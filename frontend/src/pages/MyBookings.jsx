import { useNavigate } from 'react-router-dom';
import { Bus, Calendar, MapPin, Clock, Ticket } from 'lucide-react';

const MyBookings = () => {
  const navigate = useNavigate();

  // Mock bookings data - empty state for now
  const bookings = [];

  if (bookings.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Ticket className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">No Bookings Yet</h2>
          <p className="text-muted-foreground mb-8">
            You haven't made any bus bookings yet. Search for buses and book your first trip!
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl font-semibold transition-colors shadow-button"
          >
            Book Your First Trip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">My Bookings</h1>
      {/* Booking cards would go here */}
    </div>
  );
};

export default MyBookings;
