
import { User, Mail, Phone, Calendar, Edit2 } from 'lucide-react';


const Profile = () => {
  
  const struser = sessionStorage.getItem("user")
  const user = JSON.parse(struser)
  
   console.log(user);
   
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Profile</h1>
        
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          {/* Profile Header */}
          <div className="bg-[#1B4498] from-primary to-blue-900 p-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <User className="h-10 w-10 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {user?.name || 'Guest User'}
                </h2>
                <p className="text-white/80">QuickBus Member</p>
              </div>
            </div>
          </div>

          {/* Profile Details */}
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Personal Information</h3>
              <button className="text-primary hover:text-[#3157A2] hover:cursor-pointer transition-colors flex items-center gap-1 text-sm font-medium">
                <Edit2 className="h-4 w-4" />
                Edit
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm text-gray-500 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Full Name
                </label>
                <p className="text-gray-800 font-medium">{user?.name || 'Not provided'}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-500 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Address
                </label>
                <p className="text-gray-800 font-medium">{user?.email || 'Not provided'}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-500 flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </label>
                <p className="text-gray-800 font-medium">{user?.phone || 'Not provided'}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-500 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Member Since
                </label>
                <p className="text-gray-800 font-medium">January 2025</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
