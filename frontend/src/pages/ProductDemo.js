import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Plus, Edit, Trash2, Clock, Eye, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const SHOP_ID = "demo-shop-123";

const ProductDemo = () => {
  const [timers, setTimers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTimers();
  }, []);

  const fetchTimers = async () => {
    try {
      const response = await axios.get(`${API}/timers?shopId=${SHOP_ID}`);
      setTimers(response.data);
    } catch (error) {
      console.error("Error fetching timers:", error);
      toast.error("Failed to load timers");
    } finally {
      setLoading(false);
    }
  };

  const deleteTimer = async (timerId) => {
    if (!window.confirm("Are you sure you want to delete this timer?")) return;
    
    try {
      await axios.delete(`${API}/timers/${timerId}?shopId=${SHOP_ID}`);
      toast.success("Timer deleted successfully");
      fetchTimers();
    } catch (error) {
      console.error("Error deleting timer:", error);
      toast.error("Failed to delete timer");
    }
  };

  const getTimerStatus = (timer) => {
    if (!timer.isActive) return "inactive";
    
    if (timer.type === "evergreen") return "active";
    
    const now = new Date();
    const startDate = timer.startDate ? new Date(timer.startDate) : null;
    const endDate = timer.endDate ? new Date(timer.endDate) : null;
    
    if (startDate && now < startDate) return "scheduled";
    if (endDate && now > endDate) return "expired";
    return "active";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active": return "bg-green-500";
      case "scheduled": return "bg-blue-500";
      case "expired": return "bg-gray-400";
      case "inactive": return "bg-red-500";
      default: return "bg-gray-400";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Countdown Timers
              </h1>
              <p className="text-gray-600 mt-2">Create urgency and boost conversions with countdown timers</p>
            </div>
            <div className="flex gap-3">
              <Button
                data-testid="view-demo-btn"
                onClick={() => navigate("/demo")}
                variant="outline"
                className="gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                View Demo
              </Button>
              <Button
                data-testid="create-timer-btn"
                onClick={() => navigate("/timers/new")}
                className="bg-purple-600 hover:bg-purple-700 gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Timer
              </Button>
            </div>
          </div>
        </div>

        {/* Timers Grid */}
        {loading ? (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 animate-spin mx-auto text-purple-600" />
            <p className="mt-4 text-gray-600">Loading timers...</p>
          </div>
        ) : timers.length === 0 ? (
          <Card data-testid="empty-state" className="p-12 text-center">
            <Clock className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No timers yet</h3>
            <p className="text-gray-500 mb-6">Create your first countdown timer to start driving urgency</p>
            <Button
              onClick={() => navigate("/timers/new")}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Create Your First Timer
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {timers.map((timer) => {
              const status = getTimerStatus(timer);
              return (
                <Card
                  key={timer.id}
                  data-testid={`timer-card-${timer.id}`}
                  className="p-6 hover:shadow-lg transition-all duration-200 bg-white/80 backdrop-blur"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-900 mb-1">{timer.name}</h3>
                      <Badge
                        className={`${getStatusColor(status)} text-white capitalize`}
                      >
                        {status}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        data-testid={`edit-timer-${timer.id}`}
                        onClick={() => navigate(`/timers/${timer.id}/edit`)}
                        variant="ghost"
                        size="icon"
                        className="hover:bg-purple-100"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        data-testid={`delete-timer-${timer.id}`}
                        onClick={() => deleteTimer(timer.id)}
                        variant="ghost"
                        size="icon"
                        className="hover:bg-red-100 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span className="capitalize font-medium">{timer.type} Timer</span>
                    </div>

                    {timer.type === "fixed" ? (
                      <div className="text-gray-600">
                        <div>Start: {formatDate(timer.startDate)}</div>
                        <div>End: {formatDate(timer.endDate)}</div>
                      </div>
                    ) : (
                      <div className="text-gray-600">
                        Duration: {Math.floor(timer.duration / 3600)}h {Math.floor((timer.duration % 3600) / 60)}m
                      </div>
                    )}

                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Eye className="w-4 h-4" />
                        <span>{timer.analytics?.impressions || 0} impressions</span>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500">
                      Target: <span className="capitalize">{timer.targeting?.scope}</span>
                      {timer.targeting?.scope === "products" && ` (${timer.targeting.productIds?.length || 0} products)`}
                      {timer.targeting?.scope === "collections" && ` (${timer.targeting.collectionIds?.length || 0} collections)`}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDemo;
