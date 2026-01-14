import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const SHOP_ID = "demo-shop-123";

const TimerEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    fetchTimer();
  }, [id]);

  const fetchTimer = async () => {
    try {
      const response = await axios.get(`${API}/timers/${id}?shopId=${SHOP_ID}`);
      const timer = response.data;
      
      // Format dates for datetime-local input
      if (timer.startDate) {
        timer.startDate = new Date(timer.startDate).toISOString().slice(0, 16);
      }
      if (timer.endDate) {
        timer.endDate = new Date(timer.endDate).toISOString().slice(0, 16);
      }
      
      setFormData(timer);
    } catch (error) {
      console.error("Error fetching timer:", error);
      toast.error("Failed to load timer");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...formData,
        duration: formData.type === "evergreen" ? parseInt(formData.duration) : null,
        startDate: formData.type === "fixed" ? formData.startDate : null,
        endDate: formData.type === "fixed" ? formData.endDate : null
      };

      await axios.put(`${API}/timers/${id}?shopId=${SHOP_ID}`, payload);
      toast.success("Timer updated successfully!");
      navigate("/");
    } catch (error) {
      console.error("Error updating timer:", error);
      toast.error("Failed to update timer");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !formData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          data-testid="back-to-dashboard-btn"
          onClick={() => navigate("/")}
          variant="ghost"
          className="mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <Card className="p-8 bg-white/80 backdrop-blur">
          <h1 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Edit Timer
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Timer Name</Label>
                <Input
                  id="name"
                  data-testid="timer-name-input"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="type">Timer Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger data-testid="timer-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed (Specific dates)</SelectItem>
                    <SelectItem value="evergreen">Evergreen (Per visitor)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.type === "fixed" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date & Time</Label>
                    <Input
                      id="startDate"
                      data-testid="start-date-input"
                      type="datetime-local"
                      value={formData.startDate || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date & Time</Label>
                    <Input
                      id="endDate"
                      data-testid="end-date-input"
                      type="datetime-local"
                      value={formData.endDate || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <Label htmlFor="duration">Duration (seconds)</Label>
                  <Input
                    id="duration"
                    data-testid="duration-input"
                    type="number"
                    min="60"
                    value={formData.duration || 3600}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                    required
                  />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900">Timer Content</h3>
              
              <div>
                <Label htmlFor="headline">Headline</Label>
                <Input
                  id="headline"
                  data-testid="headline-input"
                  value={formData.headline}
                  onChange={(e) => setFormData(prev => ({ ...prev, headline: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="subtext">Subtext (Optional)</Label>
                <Textarea
                  id="subtext"
                  data-testid="subtext-input"
                  value={formData.subtext || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, subtext: e.target.value }))}
                  rows={2}
                />
              </div>
            </div>

            {/* Targeting */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900">Targeting</h3>
              
              <div>
                <Label htmlFor="scope">Apply To</Label>
                <Select
                  value={formData.targeting?.scope || "all"}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    targeting: { ...prev.targeting, scope: value }
                  }))}
                >
                  <SelectTrigger data-testid="targeting-scope-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    <SelectItem value="products">Specific Products</SelectItem>
                    <SelectItem value="collections">Specific Collections</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Styling */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900">Appearance</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="backgroundColor">Background Color</Label>
                  <Input
                    id="backgroundColor"
                    data-testid="bg-color-input"
                    type="color"
                    value={formData.style?.backgroundColor || "#7C3AED"}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      style: { ...prev.style, backgroundColor: e.target.value }
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="textColor">Text Color</Label>
                  <Input
                    id="textColor"
                    data-testid="text-color-input"
                    type="color"
                    value={formData.style?.textColor || "#ffffff"}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      style: { ...prev.style, textColor: e.target.value }
                    }))}
                  />
                </div>
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center justify-between border-t pt-6">
              <div>
                <Label htmlFor="isActive">Active Status</Label>
                <p className="text-sm text-gray-500">Enable this timer</p>
              </div>
              <Switch
                id="isActive"
                data-testid="active-switch"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-6">
              <Button
                type="button"
                onClick={() => navigate("/")}
                variant="outline"
                className="flex-1"
                data-testid="cancel-btn"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
                data-testid="save-timer-btn"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default TimerEdit;
