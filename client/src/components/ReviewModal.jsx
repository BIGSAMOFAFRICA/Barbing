import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const ReviewModal = ({ booking, isOpen, onClose, onReviewSubmitted }) => {
  const [formData, setFormData] = useState({
    rating: 5,
    comment: '',
    serviceQuality: 5,
    punctuality: 5,
    professionalism: 5,
    tipAmount: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'tipAmount' ? parseFloat(value) || 0 : value
    }));
  };

  const handleRatingChange = (field, rating) => {
    setFormData(prev => ({
      ...prev,
      [field]: rating
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await axios.post('/api/reviews', {
        bookingId: booking._id,
        ...formData
      });

      toast.success('Review submitted successfully! Payment released to barber.');
      onReviewSubmitted(response.data);
      onClose();
    } catch (error) {
      console.error('Submit review error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  const StarRating = ({ rating, onRatingChange, label }) => {
    const getRatingText = (rating) => {
      switch (rating) {
        case 1: return 'Poor';
        case 2: return 'Fair';
        case 3: return 'Good';
        case 4: return 'Very Good';
        case 5: return 'Excellent';
        default: return '';
      }
    };

    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => onRatingChange(star)}
                className={`text-2xl transition-colors duration-200 ${
                  star <= rating ? 'text-barber-gold' : 'text-gray-600'
                } hover:text-barber-gold`}
                title={getRatingText(star)}
              >
                <i className="fas fa-star"></i>
              </button>
            ))}
          </div>
          <span className="text-sm text-barber-gold font-medium min-w-[80px]">
            {getRatingText(rating)}
          </span>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-barber-charcoal rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Rate Your Experience</h2>
            <p className="text-sm text-gray-400 mt-1">
              <i className="fas fa-shield-alt text-barber-gold mr-1"></i>
              Your payment will be released after submitting this review
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors duration-200"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

          {/* Escrow Information */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
            <div className="flex items-center mb-2">
              <i className="fas fa-info-circle text-blue-400 mr-2"></i>
              <h3 className="text-blue-300 font-medium">Escrow Payment Release</h3>
            </div>
            <p className="text-gray-300 text-sm">
              Your payment of <span className="text-barber-gold font-bold">₦{booking.service.price.toLocaleString()}</span> is currently secured. 
              After submitting this review, the funds will be automatically released to your barber.
            </p>
          </div>

          {/* Booking Details */}
        <div className="bg-black/30 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-3 mb-3">
            {booking.barber?.profilePicture ? (
              <img
                src={booking.barber.profilePicture}
                alt={booking.barber.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-barber-gold"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-barber-gold flex items-center justify-center">
                <i className="fas fa-user text-black"></i>
              </div>
            )}
            <div>
              <h3 className="text-lg font-semibold text-white">{booking.barber?.name}</h3>
              <p className="text-gray-300">{booking.service.name}</p>
            </div>
          </div>
          <div className="text-sm text-gray-400">
            <p>Service: ₦{booking.service.price.toLocaleString()}</p>
            <p>Date: {new Date(booking.appointmentDate).toLocaleDateString()}</p>
            <p>Time: {booking.appointmentTime}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Overall Rating */}
          <StarRating
            rating={formData.rating}
            onRatingChange={(rating) => handleRatingChange('rating', rating)}
            label="Overall Rating"
          />

          {/* Detailed Ratings */}
          <div className="grid md:grid-cols-3 gap-4">
            <StarRating
              rating={formData.serviceQuality}
              onRatingChange={(rating) => handleRatingChange('serviceQuality', rating)}
              label="Service Quality"
            />
            <StarRating
              rating={formData.punctuality}
              onRatingChange={(rating) => handleRatingChange('punctuality', rating)}
              label="Punctuality"
            />
            <StarRating
              rating={formData.professionalism}
              onRatingChange={(rating) => handleRatingChange('professionalism', rating)}
              label="Professionalism"
            />
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Your Review
            </label>
            <textarea
              name="comment"
              value={formData.comment}
              onChange={handleInputChange}
              rows="4"
              className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-barber-gold focus:outline-none transition-colors duration-300"
              placeholder="Share your experience with this barber..."
              required
            />
          </div>

          {/* Tip Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Add Tip (Optional)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">₦</span>
              <input
                type="number"
                name="tipAmount"
                value={formData.tipAmount}
                onChange={handleInputChange}
                min="0"
                step="100"
                className="w-full bg-black/50 border border-gray-600 rounded-lg pl-8 pr-4 py-3 text-white focus:border-barber-gold focus:outline-none transition-colors duration-300"
                placeholder="0"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Show appreciation for excellent service
            </p>
          </div>

          {/* Total Amount */}
          <div className="bg-barber-gold/10 border border-barber-gold rounded-lg p-4">
            <div className="flex justify-between items-center text-white">
              <span>Service Amount:</span>
              <span>₦{booking.service.price.toLocaleString()}</span>
            </div>
            {formData.tipAmount > 0 && (
              <div className="flex justify-between items-center text-white">
                <span>Tip:</span>
                <span>₦{formData.tipAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="border-t border-barber-gold/30 mt-2 pt-2">
              <div className="flex justify-between items-center text-barber-gold font-bold">
                <span>Total:</span>
                <span>₦{(booking.service.price + formData.tipAmount).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg transition-colors duration-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-barber-gold hover:bg-yellow-400 text-black py-3 rounded-lg font-semibold transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="spinner mr-2"></div>
                  Releasing Payment...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <i className="fas fa-unlock mr-2"></i>
                  Submit Review & Release Payment
                </div>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ReviewModal;