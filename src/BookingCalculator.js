import React, { useState, useEffect } from 'react';
import LocationSearch from './LocationSearch';
import { calculateDistance, geocodeAddress } from './mapsUtils';

// --- Square Payment Integration Component ---
// This simulates the Square payment form being dynamically loaded and rendered.
const SquarePaymentForm = ({ price }) => {
    // NOTE: These are MOCK IDs. Your company must replace these with their actual Sandbox or Production IDs.
    const SQUARE_APP_ID = 'sq0idp-MOCK-APP-ID-12345';
    const SQUARE_LOCATION_ID = 'MOCK_LOCATION_ID_54321';

    useEffect(() => {
        const initializeSquare = () => {
            if (!window.SqPaymentForm) {
                console.error("Square SDK not loaded. Check index.html script tag.");
                return;
            }

            const fieldStyle = {
                input: {
                    fontSize: '14px',
                    padding: '8px 12px',
                    color: '#333',
                },
            };

            // eslint-disable-next-line no-unused-vars
            const paymentForm = new window.SqPaymentForm({
                applicationId: SQUARE_APP_ID,
                locationId: SQUARE_LOCATION_ID,
                
                // Define the IDs of the HTML elements where the secure fields will be injected
                cardNumber: { elementId: 'sq-card-number', style: fieldStyle },
                cvv: { elementId: 'sq-cvv', style: fieldStyle },
                expirationDate: { elementId: 'sq-expiration-date', style: fieldStyle },
                postalCode: { elementId: 'sq-postal-code', style: fieldStyle },
                
                callbacks: {
                    /*
                    NOTE: In a real app, this is where you would handle the tokenization (payment submission).
                    */
                    cardNonceResponseReceived: function(errors, nonce, cardData) {
                        if (errors) {
                            console.error("Payment tokenization failed:", errors);
                            alert(`Error processing card: ${errors[0].message}`);
                            return;
                        }
                        console.log("SUCCESS! Payment Nonce generated (Ready for backend processing):", nonce);
                        alert(`Booking Confirmed! (Mock Payment Nonce: ${nonce})`);
                    },
                    unsupportedBrowserDetected: function() {
                        console.error("Browser unsupported by Square SDK.");
                    },
                    paymentFormLoaded: function() {
                        console.log("Square Payment Form fields loaded successfully.");
                    }
                }
            });
        };
        
        if (window.SqPaymentForm) {
            initializeSquare();
        } else {
            const checkScript = setInterval(() => {
                if (window.SqPaymentForm) {
                    clearInterval(checkScript);
                    initializeSquare();
                }
            }, 100);
        }
    }, [price]);

    return (
        <div className="square-placeholder">
            <p style={{fontSize: '0.85rem', color: '#2F3691', fontWeight: 'bold', marginBottom: '10px'}}>
                (Secure Payment Fields are loading from Square's Servers)
            </p>
            <div className="square-form-mock">
                
                {/* These are the containers where Square will inject its secure iframes */}
                <div id="sq-card-number"></div>
                <div id="sq-expiration-date"></div>
                <div id="sq-cvv"></div>
                <div id="sq-postal-code"></div>

                <button 
                    className="square-pay-btn"
                    onClick={() => console.log("Simulating Square payment initiation...")}
                >
                    Complete Booking: Pay ${price}
                </button>
            </div>
        </div>
    );
};
// End of SquarePaymentForm component

// --- Mock Availability Logic ---
const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 5; i++) {
        const nextDay = new Date(today);
        nextDay.setDate(today.getDate() + i + 1);
        dates.push(nextDay.toISOString().split('T')[0]);
    }
    return dates;
};

const COST_PER_MILE = 1.00;
const MINIMUM_FARE = 75;


function BookingCalculator({ onNavigate }) {
  const availableDates = getAvailableDates();
  const [step, setStep] = useState(1); 
  const [formData, setFormData] = useState({
    pickup: '',
    dropoff: '',
    pickupLocation: null,
    dropoffLocation: null,
    date: availableDates[0],
    time: '12:00',
    riders: 1,
  });
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setQuote(null);
    setError('');
  };

  const handleLocationSelect = (type, locationData) => {
    setFormData(prev => ({
      ...prev,
      [type]: locationData.address,
      [`${type}Location`]: locationData
    }));
    setQuote(null);
    setError('');
  };

  const calculateQuote = async () => {
    const { pickup, dropoff, riders } = formData;
    if (!pickup || !dropoff || !riders || !formData.date || !formData.time) {
      setError("Please fill out all required fields (Location, Date, and Time).");
      setQuote(null);
      return;
    }

    setIsCalculating(true);
    setError('');
    setQuote(null);

    try {
      let origin = formData.pickupLocation;
      let destination = formData.dropoffLocation;

      if (!origin || !origin.lat) {
        origin = await geocodeAddress(pickup);
      }
      if (!destination || !destination.lat) {
        destination = await geocodeAddress(dropoff);
      }

      const result = await calculateDistance(origin, destination);
      const distanceMiles = result.distance;
      const estimatedPrice = Math.max(Math.round(distanceMiles * COST_PER_MILE), MINIMUM_FARE);
      const details = distanceMiles * COST_PER_MILE < MINIMUM_FARE
        ? `$${MINIMUM_FARE} minimum fare (${distanceMiles} miles × $${COST_PER_MILE}/mile).`
        : `${distanceMiles} miles × $${COST_PER_MILE}/mile${result.fallback ? ' (straight-line estimate)' : ' (driving distance)'}`;

      setQuote({
        price: estimatedPrice,
        distance: distanceMiles,
        duration: result.duration,
        details,
      });
    } catch (err) {
      setError(`Could not calculate route: ${err.message}. Please check your locations and try again.`);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleBook = () => {
    setStep(2); // Proceed to Schedule
  };

  const handleSchedule = () => {
      setStep(3); // Proceed to Payment Method Selection
  };

  const handlePaymentMethodSelection = (method) => {
      setPaymentMethod(method);
      setStep(4); // Proceed to Payment Processing/Confirmation
  };

  // UI for the Quote Calculator (Step 1)
  const renderQuoteCalculator = () => (
    <div className="booking-container">
      <div className="calculator-panel">
        <h2 className="panel-title">1. Get Your Ride Quote</h2>

        <div className="form-group">
            <label>Pick Up Location</label>
            <LocationSearch
                placeholder="e.g., Cornell University, Ithaca, NY"
                value={formData.pickup}
                onChange={(value) => {
                    setFormData(prev => ({ ...prev, pickup: value, pickupLocation: null }));
                    setQuote(null);
                    setError('');
                }}
                onSelect={(locationData) => handleLocationSelect('pickup', locationData)}
            />
        </div>
        
        <div className="form-group">
            <label>Drop Off Location</label>
            <LocationSearch
                placeholder="e.g., JFK Airport, Rochester, NY"
                value={formData.dropoff}
                onChange={(value) => {
                    setFormData(prev => ({ ...prev, dropoff: value, dropoffLocation: null }));
                    setQuote(null);
                    setError('');
                }}
                onSelect={(locationData) => handleLocationSelect('dropoff', locationData)}
            />
        </div>

        <div className="form-row">
            <div className="form-group half-width">
                <label htmlFor="date">Date (Availability Check)</label>
                <select 
                    id="date" name="date" value={formData.date} onChange={handleInputChange} required
                >
                    {availableDates.map(dateStr => (
                        <option key={dateStr} value={dateStr}>{new Date(dateStr).toLocaleDateString()}</option>
                    ))}
                </select>
            </div>

            <div className="form-group half-width">
                <label htmlFor="time">Time</label>
                <input 
                    id="time" name="time" type="time" value={formData.time} onChange={handleInputChange} required
                />
            </div>
        </div>

        <div className="form-group">
            <label htmlFor="riders">Number of Riders</label>
            <select id="riders" name="riders" value={formData.riders} onChange={handleInputChange}>
                {[1, 2, 3, 4, 5, 6].map(num => (
                    <option key={num} value={num}>{num} Rider{num > 1 ? 's' : ''}</option>
                ))}
            </select>
        </div>

        {error && <p className="error-message">{error}</p>}
        
        <button className="quote-btn large" onClick={calculateQuote} disabled={isCalculating}>
          {isCalculating ? 'CALCULATING...' : 'CALCULATE ESTIMATE'}
        </button>
      </div>

      <div className="quote-results-panel">
        <h2 className="panel-title">Route Preview & Estimate</h2>
        
        {isCalculating ? (
          <div className="map-placeholder-box">
            <p className="preview-message">Calculating driving distance via live routing...</p>
          </div>
        ) : quote ? (
          <div className="quote-display">
            <p className="quote-price-label">Estimated Price</p>
            <p className="quote-price">${quote.price}<span className="currency"> USD</span></p>
            
            <div className="quote-details">
                <p><strong>Route:</strong> {formData.pickup} to {formData.dropoff}</p>
                <p><strong>Distance:</strong> {quote.distance} miles</p>
                {quote.duration && <p><strong>Est. Drive Time:</strong> {quote.duration}</p>}
                <p><strong>Riders:</strong> {formData.riders}</p>
                <p><strong>Pricing:</strong> {quote.details}</p>
            </div>
            
            <button className="book-btn" onClick={handleBook}>PROCEED TO SCHEDULE</button>
          </div>
        ) : (
          <div className="map-placeholder-box">
            <img src="/map-placeholder.png" alt="Map Preview" className="map-preview-image" />
            <p className="preview-message">Enter your trip details above to calculate distance and receive an instant quote.</p>
          </div>
        )}
      </div>
    </div>
  );

  // UI for the Scheduling Step (Step 2)
  const renderScheduleRide = () => (
    <div className="schedule-payment-container">
        <h2 className="panel-title">2. Schedule Your Ride</h2>
        <div className="back-link" onClick={() => setStep(1)}>&larr; Back to Quote</div>
        
        <div className="schedule-details">
            <div className="detail-card">
                <h3>Trip Summary</h3>
                <p><strong>From:</strong> {formData.pickup}</p>
                <p><strong>To:</strong> {formData.dropoff}</p>
                <p><strong>Date/Time:</strong> {new Date(formData.date).toLocaleDateString()} at {formData.time}</p>
                <p><strong>Riders:</strong> {formData.riders}</p>
                <p className="final-price"><strong>Total Cost:</strong> ${quote.price} USD</p>
            </div>
            
            <div className="payment-placeholder-card">
                <h3>Select Final Time & Driver (via Calendly)</h3>
                <p className="subtext">
                    Click the button below to open the external scheduling link in a new window to select your driver and final reservation time.
                </p>
                
                <a 
                    href="https://calendly.com/YOUR_COMPANY_LINK/safetrip-booking" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="calendly-link-btn"
                >
                    Open Calendly Scheduling Page
                </a>
                
                <p className="subtext" style={{marginTop: '2rem'}}>
                    Once scheduled on Calendly, confirm below to proceed to payment.
                </p>
                <button className="book-btn" onClick={handleSchedule}>I HAVE SCHEDULED, PROCEED TO PAYMENT</button>
            </div>
        </div>
    </div>
  );

  // UI for the Payment Step (Step 3) - Payment Method Selection
  const renderPaymentMethodSelection = () => (
    <div className="schedule-payment-container">
        <h2 className="panel-title">3. Select Payment Method</h2>
        <div className="back-link" onClick={() => setStep(2)}>&larr; Back to Scheduling</div>
        
        <div className="schedule-details">
            <div className="detail-card">
                <h3>Trip Summary</h3>
                <p><strong>From:</strong> {formData.pickup}</p>
                <p><strong>To:</strong> {formData.dropoff}</p>
                <p><strong>Date/Time:</strong> {new Date(formData.date).toLocaleDateString()} at {formData.time}</p>
                <p><strong>Riders:</strong> {formData.riders}</p>
                <p className="final-price"><strong>Total Cost:</strong> ${quote.price} USD</p>
            </div>
            
            <div className="payment-method-selection-card">
                <h3>How Would You Like to Pay?</h3>
                <p className="subtext">
                    Choose your preferred payment method to secure your booking.
                </p>
                
                <div className="payment-method-options">
                    <button 
                        className="payment-option-btn" 
                        onClick={() => handlePaymentMethodSelection('pay-person')}
                    >
                        <div className="payment-option-icon">💵</div>
                        <div className="payment-option-text">
                            <strong>Pay in Person</strong>
                            <p>Pay the driver when they arrive</p>
                        </div>
                    </button>
                    
                    <button 
                        className="payment-option-btn" 
                        onClick={() => handlePaymentMethodSelection('pay-card')}
                    >
                        <div className="payment-option-icon">💳</div>
                        <div className="payment-option-text">
                            <strong>Pay by Card</strong>
                            <p>Secure payment by card to confirm booking</p>
                        </div>
                    </button>
                </div>
                </div>
            </div>
        </div>
  );

  // UI for Step 4 - Payment Processing or Confirmation
  const renderPaymentProcessing = () => (
    <div className="schedule-payment-container">
        <h2 className="panel-title">4. Complete Your Booking</h2>
        <div className="back-link" onClick={() => setStep(3)}>&larr; Back to Payment Method</div>
        
        <div className="schedule-details">
            <div className="detail-card">
                <h3>Trip Summary</h3>
                <p><strong>From:</strong> {formData.pickup}</p>
                <p><strong>To:</strong> {formData.dropoff}</p>
                <p><strong>Date/Time:</strong> {new Date(formData.date).toLocaleDateString()} at {formData.time}</p>
                <p><strong>Riders:</strong> {formData.riders}</p>
                <p className="final-price"><strong>Total Cost:</strong> ${quote.price} USD</p>
            </div>
            
            <div className="payment-placeholder-card">
                <h3>Payment & Confirmation</h3>
                <p className="subtext">
                    {paymentMethod === 'pay-card' ? "Please use the secure form below to complete your payment and confirm your booking." : 
                     "Your booking will be confirmed. You'll pay the driver when they arrive."}
                </p>
                
                {paymentMethod === 'pay-card' && <SquarePaymentForm price={quote.price} />}
                
                {paymentMethod === 'pay-person' && (
                    <div className="in-person-payment-confirmation">
                        <div className="confirmation-box">
                            <h4>💵 Pay in Person</h4>
                            <p>Your booking is confirmed! Please have the exact amount ready (${quote.price} USD) when the driver arrives.</p>
                            <p className="confirmation-details">
                                <strong>Booking Reference:</strong> SAFERIDE-{Math.floor(Math.random() * 1000000)}</p>
                            <p className="confirmation-details">
                                You will receive a confirmation email with your driver details and tracking information shortly.</p>
                        </div>
                        <button className="book-btn confirmation-btn" onClick={() => onNavigate('home')}>
                            Return to Homepage
                        </button>
                    </div>
                )}
                
                {paymentMethod === 'pay-card' && (
                    <p className="subtext">
                        Upon successful payment, you will receive a confirmation email with driver and tracking details.
                    </p>
                )}
            </div>
        </div>
        
    </div>
  );

  // UI for the Payment Step (Step 3)
  const renderSchedulePayment = () => (
    <div className="schedule-payment-container">
        <h2 className="panel-title">3. Secure Payment</h2>
        <div className="back-link" onClick={() => setStep(2)}>&larr; Back to Scheduling</div>

        <div className="schedule-details">
            <div className="detail-card">
                <h3>Trip Summary</h3>
                <p><strong>From:</strong> {formData.pickup}</p>
                <p><strong>To:</strong> {formData.dropoff}</p>
                <p><strong>Date/Time:</strong> {new Date(formData.date).toLocaleDateString()} at {formData.time}</p>
                <p><strong>Riders:</strong> {formData.riders}</p>
                <p className="final-price"><strong>Total Cost:</strong> ${quote.price} USD</p>
            </div>
            
            <div className="payment-placeholder-card">
                <h3>Secure Payment & Confirmation</h3>
                <p className="subtext">
                    Please use the secure form below to complete your payment and confirm your booking.
                    (Your payment is processed by Square, ensuring security.)
                </p>
                
                <SquarePaymentForm price={quote.price} />
                
                <p className="subtext">
                    Upon successful payment, you will receive a confirmation email with driver and tracking details.
                </p>
            </div>
        </div>
        
    </div>
  );


  return (
    <div className="booking-page-wrapper">
        <h1 className="booking-page-header">Book Your SafeRide Shuttle</h1>
        {step === 1 && renderQuoteCalculator()}
        {step === 2 && renderScheduleRide()}
        {step === 3 && renderPaymentMethodSelection()}
        {step === 4 && renderPaymentProcessing()}
        <button className="back-home-btn" onClick={() => onNavigate('home')}>&larr; Return to Homepage</button>
    </div>
  );
}

export default BookingCalculator;