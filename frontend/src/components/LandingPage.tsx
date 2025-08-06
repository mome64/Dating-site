import React from 'react';
import { Heart, MessageCircle, Shield, Star, ArrowRight, Users, Zap } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onSignIn }) => {
  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Smart Matching",
      description: "Our AI algorithm finds your perfect match based on compatibility, interests, and location."
    },
    {
      icon: <MessageCircle className="w-8 h-8" />,
      title: "Real-Time Chat",
      description: "Connect instantly with your matches through our seamless messaging platform."
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Safe & Secure",
      description: "Your privacy matters. All profiles are verified and your data is always protected."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Active Community",
      description: "Join thousands of singles already finding meaningful connections on our platform."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      age: 28,
      text: "I found my soulmate within the first week! The matching algorithm is incredibly accurate.",
      rating: 5
    },
    {
      name: "Mike Chen",
      age: 32,
      text: "Finally, a dating app that focuses on real connections. Met some amazing people here.",
      rating: 5
    },
    {
      name: "Emma Davis",
      age: 26,
      text: "Love the clean interface and how easy it is to start conversations with matches.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100">
      {/* Header */}
      <header className="relative z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Heart className="w-8 h-8 text-pink-500" />
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              LoveConnect
            </span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-gray-600 hover:text-pink-500 transition-colors">Features</a>
            <a href="#testimonials" className="text-gray-600 hover:text-pink-500 transition-colors">Success Stories</a>
            <button
              onClick={onSignIn}
              className="px-6 py-2 text-pink-500 border border-pink-500 rounded-full hover:bg-pink-50 transition-colors"
            >
              Sign In
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight">
              Find Your
              <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                {" "}Perfect Match
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-12 leading-relaxed">
              Join millions of singles who trust LoveConnect to find meaningful relationships. 
              Our smart matching algorithm connects you with people who share your interests and values.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={onGetStarted}
                className="group px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full font-semibold text-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onSignIn}
                className="px-8 py-4 text-pink-500 border-2 border-pink-500 rounded-full font-semibold text-lg hover:bg-pink-50 transition-colors"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="mt-20 max-w-5xl mx-auto">
          <div className="relative">
            <img
              src="https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Happy couple"
              className="w-full h-96 object-cover rounded-3xl shadow-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-3xl"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Why Choose <span className="text-pink-500">LoveConnect</span>?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We've built the most advanced dating platform to help you find genuine connections faster than ever before.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 bg-gradient-to-br from-white to-pink-50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-pink-100"
              >
                <div className="text-pink-500 mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="px-6 py-20 bg-gradient-to-r from-pink-500 to-purple-600">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-white">
            <h2 className="text-4xl md:text-5xl font-bold mb-16">Join Our Success Story</h2>
            <div className="grid md:grid-cols-3 gap-12">
              <div>
                <div className="text-5xl md:text-6xl font-bold mb-4">2M+</div>
                <div className="text-xl opacity-90">Active Users</div>
              </div>
              <div>
                <div className="text-5xl md:text-6xl font-bold mb-4">50K+</div>
                <div className="text-xl opacity-90">Success Stories</div>
              </div>
              <div>
                <div className="text-5xl md:text-6xl font-bold mb-4">1M+</div>
                <div className="text-xl opacity-90">Matches Made</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="px-6 py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Success Stories</h2>
            <p className="text-xl text-gray-600">Real people, real connections, real love stories.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-lg">
                <div className="flex mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 text-lg leading-relaxed">"{testimonial.text}"</p>
                <div>
                  <div className="font-semibold text-gray-800">{testimonial.name}</div>
                  <div className="text-gray-500">Age {testimonial.age}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-gradient-to-r from-purple-600 to-pink-500">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-8">Ready to Find Love?</h2>
          <p className="text-xl mb-12 opacity-90">
            Your perfect match is just a swipe away. Join LoveConnect today and start your journey to finding meaningful connections.
          </p>
          <button
            onClick={onGetStarted}
            className="group px-12 py-4 bg-white text-purple-600 rounded-full font-bold text-xl hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 flex items-center space-x-3 mx-auto"
          >
            <span>Start Your Love Story</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-8">
            <Heart className="w-8 h-8 text-pink-500" />
            <span className="text-2xl font-bold">LoveConnect</span>
          </div>
          <div className="text-gray-400">
            © 2025 LoveConnect. All rights reserved. Made with ❤️ for finding love.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;