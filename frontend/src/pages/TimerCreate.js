import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { ArrowLeft, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import AITimerDialog from "../components/AITimerDialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const SHOP_ID = "demo-shop-123";

const TimerCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "fixed",
    startDate: "",
    endDate: "",
    duration: 3600,
    headline: "SPECIAL OFFER ENDS IN",
    subtext: "",
    isActive: true,
    targeting: {
      scope: "all",
      productIds: [],
      collectionIds: []
    },
    style: {
      backgroundColor: "#7C3AED",
      textColor: "#ffffff",
      fontSize: "16px",
      position: "above-button",
      borderRadius: "8px",
      padding: "12px 24px"
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        shopId: SHOP_ID,
        ...formData,
        duration: formData.type === "evergreen" ? parseInt(formData.duration) : null,
        startDate: formData.type === "fixed" ? formData.startDate : null,
        endDate: formData.type === "fixed" ? formData.endDate : null
      };

      console.log("Creating timer with payload:", payload);
      const response = await axios.post(`${API}/timers`, payload);
      console.log("Timer creation response:", response.data);
      toast.success("Timer created successfully!");
      navigate("/");
    } catch (error) {
      console.error("Error creating timer:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      const errorMsg = error.response?.data?.detail || error.response?.data?.message || error.message || "Failed to create timer";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleAISuggestion = (aiData) => {
    setFormData(prev => ({
      ...prev,
      name: aiData.name,
      type: aiData.type,
      duration: aiData.duration || 3600,
      headline: aiData.headline,
      subtext: aiData.subtext || ""
    }));
    toast.success("AI suggestions applied! Review and edit before saving.");
  };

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
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Create New Timer
            </h1>
            <Button
              data-testid="generate-ai-btn"
              onClick={() => setShowAIDialog(true)}
              variant="outline"
              className="gap-2 border-purple-300 text-purple-700 hover:bg-purple-50"
            >
              <Sparkles className="w-4 h-4" />
              Generate with AI
            </Button>
          </div>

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
                  placeholder="e.g., Flash Sale Timer"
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
                <p className="text-sm text-gray-500 mt-1">
                  {formData.type === "fixed" 
                    ? "All visitors see the same countdown to a specific date"
                    : "Each visitor sees their own countdown that starts when they first visit"}
                </p>
              </div>

              {formData.type === "fixed" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date & Time</Label>
                    <Input
                      id="startDate"
                      data-testid="start-date-input"
                      type="datetime-local"
                      value={formData.startDate}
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
                      value={formData.endDate}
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
                    value={formData.duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Suggested: 3600 (1 hour), 7200 (2 hours), 86400 (24 hours)
                  </p>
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
                  placeholder="SPECIAL OFFER ENDS IN"
                  maxLength={50}
                  required
                />
              </div>

              <div>
                <Label htmlFor="subtext">Subtext (Optional)</Label>
                <Textarea
                  id="subtext"
                  data-testid="subtext-input"
                  value={formData.subtext}
                  onChange={(e) => setFormData(prev => ({ ...prev, subtext: e.target.value }))}
                  placeholder="Don't miss this limited-time deal"
                  maxLength={80}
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
                  value={formData.targeting.scope}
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

              {formData.targeting.scope === "products" && (
                <div>
                  <Label htmlFor="productIds">Product IDs (comma-separated)</Label>
                  <Input
                    id="productIds"
                    data-testid="product-ids-input"
                    placeholder="e.g., 123, 456, 789"
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      targeting: {
                        ...prev.targeting,
                        productIds: e.target.value.split(',').map(id => id.trim()).filter(Boolean)
                      }
                    }))}
                  />
                </div>
              )}

              {formData.targeting.scope === "collections" && (
                <div>
                  <Label htmlFor="collectionIds">Collection IDs (comma-separated)</Label>
                  <Input
                    id="collectionIds"
                    data-testid="collection-ids-input"
                    placeholder="e.g., col_123, col_456"
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      targeting: {
                        ...prev.targeting,
                        collectionIds: e.target.value.split(',').map(id => id.trim()).filter(Boolean)
                      }
                    }))}
                  />
                </div>
              )}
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
                    value={formData.style.backgroundColor}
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
                    value={formData.style.textColor}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      style: { ...prev.style, textColor: e.target.value }
                    }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="position">Position on Page</Label>
                <Select
                  value={formData.style.position}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    style: { ...prev.style, position: value }
                  }))}
                >
                  <SelectTrigger data-testid="position-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="above-title">Above Product Title</SelectItem>
                    <SelectItem value="above-button">Above Add to Cart Button</SelectItem>
                    <SelectItem value="below-button">Below Add to Cart Button</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center justify-between border-t pt-6">
              <div>
                <Label htmlFor="isActive">Active Status</Label>
                <p className="text-sm text-gray-500">Enable this timer immediately</p>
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
                disabled={loading}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
                data-testid="save-timer-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Timer"
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <AITimerDialog
        open={showAIDialog}
        onOpenChange={setShowAIDialog}
        onApply={handleAISuggestion}
      />
    </div>
  );
};

export default TimerCreate;
