import React, { useState } from 'react';

interface ExecutionFormProps {
  onExecute: (data: any) => void;
  loading: boolean;
}

const ExecutionForm: React.FC<ExecutionFormProps> = ({ onExecute, loading }) => {
  const [formData, setFormData] = useState({
    productTitle: 'Stainless Steel Water Bottle 32oz Insulated',
    price: 29.99,
    rating: 4.2,
    reviews: 1247,
    category: 'Sports & Outdoors',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'price' || name === 'rating' || name === 'reviews' ? parseFloat(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExecute(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="execution-form">
      <div className="form-group">
        <label>Product Title</label>
        <input
          type="text"
          name="productTitle"
          value={formData.productTitle}
          onChange={handleChange}
          disabled={loading}
          placeholder="Enter product title"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Price ($)</label>
          <input 
            type="number" 
            name="price" 
            step="0.01" 
            value={formData.price} 
            onChange={handleChange} 
            disabled={loading}
            placeholder="0.00"
          />
        </div>
        
        <div className="form-group">
          <label>Rating (⭐)</label>
          <input 
            type="number" 
            name="rating" 
            step="0.1" 
            min="0" 
            max="5" 
            value={formData.rating} 
            onChange={handleChange} 
            disabled={loading}
            placeholder="0.0"
          />
        </div>

        <div className="form-group">
          <label>Reviews</label>
          <input 
            type="number" 
            name="reviews" 
            value={formData.reviews} 
            onChange={handleChange} 
            disabled={loading}
            placeholder="0"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Category</label>
        <input
          type="text"
          name="category"
          value={formData.category}
          onChange={handleChange}
          disabled={loading}
          placeholder="Enter category"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'Executing...' : 'Find Competitor'}
      </button>
    </form>
  );
};

export default ExecutionForm;
