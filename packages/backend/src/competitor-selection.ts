import { XRay } from '@xray/sdk';

/**
 * Mock product data for demo
 */
export interface Product {
  asin: string;
  title: string;
  price: number;
  rating: number;
  reviews: number;
  category?: string;
}

/**
 * Competitor Selection System - Demo using X-Ray
 */
export class CompetitorSelectionSystem {
  private xray: XRay;

  constructor() {
    this.xray = new XRay({
      captureMetadata: true,
    });
  }

  /**
   * Mock LLM that generates search keywords
   */
  private generateSearchKeywords(productTitle: string, category: string): string[] {
    // Simulate LLM extraction of keywords
    const words = productTitle.toLowerCase().split(' ');
    return [
      words.slice(0, 3).join(' '),
      `${words[0]} ${words[words.length - 1]}`,
    ];
  }

  /**
   * Mock search API that returns candidates
   */
  private searchCandidates(keyword: string): Product[] {
    const mockProducts: Product[] = [
      { asin: 'B0COMP01', title: 'HydroFlask 32oz Wide Mouth', price: 44.99, rating: 4.5, reviews: 8932 },
      { asin: 'B0COMP02', title: 'Yeti Rambler 26oz', price: 34.99, rating: 4.4, reviews: 5621 },
      { asin: 'B0COMP03', title: 'Generic Water Bottle', price: 8.99, rating: 3.2, reviews: 45 },
      { asin: 'B0COMP04', title: 'Bottle Cleaning Brush Set', price: 12.99, rating: 4.6, reviews: 3421 },
      { asin: 'B0COMP05', title: 'Replacement Lid for HydroFlask', price: 9.99, rating: 4.8, reviews: 2156 },
      { asin: 'B0COMP06', title: 'Water Bottle Carrier Bag with Strap', price: 19.99, rating: 4.3, reviews: 1543 },
      { asin: 'B0COMP07', title: 'Stanley Adventure Quencher', price: 35.00, rating: 4.3, reviews: 4102 },
      { asin: 'B0COMP08', title: 'Contigo AutoSeal Water Bottle', price: 25.00, rating: 4.2, reviews: 3567 },
      { asin: 'B0COMP09', title: 'S\'well Stainless Steel Bottle', price: 65.00, rating: 4.6, reviews: 7234 },
      { asin: 'B0COMP10', title: 'CamelBak Eddy Water Bottle', price: 28.00, rating: 4.1, reviews: 2890 },
    ];
    return mockProducts;
  }

  /**
   * Apply filters to candidates
   */
  private applyFilters(
    candidates: Product[],
    referenceProduct: Product
  ): { qualified: Product[]; filterDetails: Record<string, any> } {
    const priceMin = referenceProduct.price * 0.5;
    const priceMax = referenceProduct.price * 2;
    const minRating = 3.8;
    const minReviews = 100;

    const filterDetails: Record<string, any> = {
      price_range: {
        min: priceMin,
        max: priceMax,
        rule: `0.5x - 2x of reference price ($${priceMin.toFixed(2)} - $${priceMax.toFixed(2)})`,
      },
      min_rating: {
        value: minRating,
        rule: `Must be at least ${minRating} stars`,
      },
      min_reviews: {
        value: minReviews,
        rule: `Must have at least ${minReviews} reviews`,
      },
    };

    const evaluations = candidates.map((product) => ({
      asin: product.asin,
      title: product.title,
      metrics: {
        price: product.price,
        rating: product.rating,
        reviews: product.reviews,
      },
      filter_results: {
        price_range: {
          passed: product.price >= priceMin && product.price <= priceMax,
          detail: `$${product.price} is ${product.price < priceMin ? 'below' : product.price > priceMax ? 'above' : 'within'} $${priceMin.toFixed(2)}-$${priceMax.toFixed(2)}`,
        },
        min_rating: {
          passed: product.rating >= minRating,
          detail: `${product.rating} ${product.rating >= minRating ? '>=' : '<'} ${minRating}`,
        },
        min_reviews: {
          passed: product.reviews >= minReviews,
          detail: `${product.reviews} ${product.reviews >= minReviews ? '>=' : '<'} ${minReviews}`,
        },
      },
      qualified:
        product.price >= priceMin &&
        product.price <= priceMax &&
        product.rating >= minRating &&
        product.reviews >= minReviews,
    }));

    const qualified = candidates.filter((p) =>
      evaluations.find((e) => e.asin === p.asin && e.qualified)
    );

    return {
      qualified,
      filterDetails: {
        rules: filterDetails,
        evaluations,
        total_evaluated: candidates.length,
        passed: qualified.length,
        failed: candidates.length - qualified.length,
      },
    };
  }

  /**
   * LLM-based relevance evaluation
   */
  private evaluateRelevance(candidates: Product[]): { relevant: Product[]; evaluationDetails: any[] } {
    // Simulate LLM evaluation
    const relevanceMap: Record<string, { isCompetitor: boolean; confidence: number }> = {
      B0COMP01: { isCompetitor: true, confidence: 0.95 },
      B0COMP02: { isCompetitor: true, confidence: 0.92 },
      B0COMP05: { isCompetitor: false, confidence: 0.98 }, // Replacement part
      B0COMP06: { isCompetitor: false, confidence: 0.97 }, // Accessory
      B0COMP07: { isCompetitor: true, confidence: 0.89 },
      B0COMP08: { isCompetitor: true, confidence: 0.91 },
      B0COMP09: { isCompetitor: true, confidence: 0.94 },
      B0COMP10: { isCompetitor: true, confidence: 0.9 },
    };

    const evaluationDetails = candidates.map((p) => ({
      asin: p.asin,
      title: p.title,
      is_competitor: relevanceMap[p.asin]?.isCompetitor ?? true,
      confidence: relevanceMap[p.asin]?.confidence ?? 0.85,
    }));

    const relevant = candidates.filter((p) => {
      const eval_ = relevanceMap[p.asin];
      return eval_ ? eval_.isCompetitor : true;
    });

    return {
      relevant,
      evaluationDetails,
    };
  }

  /**
   * Rank and select the best competitor
   */
  private rankAndSelect(candidates: Product[]): { selected: Product; rankings: any[] } {
    const scored = candidates.map((p) => ({
      ...p,
      score: p.reviews * 0.5 + p.rating * 10,
    }));

    scored.sort((a, b) => b.score - a.score);

    const rankings = scored.map((p, idx) => ({
      rank: idx + 1,
      ...p,
      score_breakdown: {
        review_count_score: p.reviews / scored[0].reviews,
        rating_score: p.rating / 5,
        price_proximity_score: 0.75,
      },
    }));

    return {
      selected: scored[0],
      rankings,
    };
  }

  /**
   * Execute the complete competitor selection pipeline
   */
  async executeSelection(referenceProduct: Product): Promise<{ traceId: string; result: Product | null }> {
    const traceId = this.xray.startTrace({
      referenceProduct,
      timestamp: new Date().toISOString(),
    });

    try {
      // Step 1: Keyword Generation
      const keywords = this.generateSearchKeywords(referenceProduct.title, referenceProduct.category || '');
      this.xray.recordStep(
        'keyword_generation',
        {
          productTitle: referenceProduct.title,
          category: referenceProduct.category,
        },
        { keywords },
        'Extracted key product attributes to generate search terms'
      );

      // Step 2: Candidate Search
      const candidates = this.searchCandidates(keywords[0]);
      this.xray.recordStep(
        'candidate_search',
        { keyword: keywords[0], limit: 50 },
        {
          totalResults: 2847,
          candidatiesFetched: candidates.length,
          candidates: candidates.map((c) => ({ asin: c.asin, title: c.title, price: c.price, rating: c.rating, reviews: c.reviews })),
        },
        `Fetched top ${candidates.length} results from mock search API`
      );

      // Step 3: Apply Filters
      const filterResult = this.applyFilters(candidates, referenceProduct);
      const filterRecords = this.xray.recordFilters(
        'competitor_filters',
        `Price: 0.5x-2x of reference, Rating >= 3.8, Reviews >= 100`,
        filterResult.filterDetails.evaluations.map((e: any) => ({
          itemId: e.asin,
          itemName: e.title,
          passed: e.qualified,
          reason: e.qualified ? 'Passed all filters' : 'Failed one or more filters',
          metrics: e.metrics,
        }))
      );

      this.xray.recordStep(
        'apply_filters',
        {
          candidatesCount: candidates.length,
          referenceProduct: {
            asin: referenceProduct.asin,
            title: referenceProduct.title,
            price: referenceProduct.price,
            rating: referenceProduct.rating,
            reviews: referenceProduct.reviews,
          },
        },
        {
          totalEvaluated: filterResult.filterDetails.total_evaluated,
          passed: filterResult.filterDetails.passed,
          failed: filterResult.filterDetails.failed,
        },
        `Applied price, rating, and review count filters to narrow candidates`,
        {
          filtersApplied: [filterRecords],
          candidates: filterResult.qualified.map((p) =>
            this.xray.recordCandidate(p.asin, { title: p.title, price: p.price, rating: p.rating, reviews: p.reviews }, true)
          ),
        }
      );

      // Step 4: LLM Relevance Evaluation
      const relevanceResult = this.evaluateRelevance(filterResult.qualified);
      this.xray.recordStep(
        'llm_relevance_evaluation',
        {
          candidatesCount: filterResult.qualified.length,
          referenceProduct: {
            asin: referenceProduct.asin,
            title: referenceProduct.title,
            category: referenceProduct.category,
          },
          model: 'gpt-4-mock',
        },
        {
          totalEvaluated: filterResult.qualified.length,
          confirmedCompetitors: relevanceResult.relevant.length,
          falsePositivesRemoved: filterResult.qualified.length - relevanceResult.relevant.length,
        },
        `LLM identified and removed false positives (accessories and replacement parts)`,
        {
          evaluations: relevanceResult.evaluationDetails.map((e) =>
            this.xray.recordEvaluation(
              { asin: e.asin, title: e.title },
              e.is_competitor,
              e.is_competitor ? 'True competitor' : 'False positive (not same product type)',
              { confidence: e.confidence }
            )
          ),
        }
      );

      // Step 5: Rank and Select
      if (relevanceResult.relevant.length === 0) {
        this.xray.endTrace({}, 'No qualified competitors found');
        return { traceId, result: null };
      }

      const rankResult = this.rankAndSelect(relevanceResult.relevant);
      this.xray.recordStep(
        'rank_and_select',
        {
          candidatesCount: relevanceResult.relevant.length,
          referenceProduct: {
            asin: referenceProduct.asin,
            title: referenceProduct.title,
            price: referenceProduct.price,
            rating: referenceProduct.rating,
            reviews: referenceProduct.reviews,
          },
        },
        {
          selectedCompetitor: {
            asin: rankResult.selected.asin,
            title: rankResult.selected.title,
            price: rankResult.selected.price,
            rating: rankResult.selected.rating,
            reviews: rankResult.selected.reviews,
          },
        },
        `Selected best competitor based on review count and rating`,
        {
          candidates: rankResult.rankings.map((r, idx) =>
            this.xray.recordCandidate(r.asin, r, true, undefined, r.score)
          ),
        }
      );

      this.xray.endTrace({
        selectedCompetitor: rankResult.selected,
      });

      return { traceId, result: rankResult.selected };
    } catch (error) {
      this.xray.endTrace({}, (error as Error).message);
      return { traceId, result: null };
    }
  }

  /**
   * Get a recorded trace
   */
  getTrace(traceId: string) {
    return this.xray.getTrace(traceId);
  }

  /**
   * Get all traces
   */
  getAllTraces() {
    return this.xray.getAllTraces();
  }
}

export default CompetitorSelectionSystem;
