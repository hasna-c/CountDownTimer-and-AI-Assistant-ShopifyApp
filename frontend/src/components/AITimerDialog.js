import { useState } from "react";
import axios from "axios";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const SHOP_ID = "demo-shop-123";

const AITimerDialog = ({ open, onOpenChange, onApply }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    productTitle: "",
    collectionTitle: "",
    intent: ""
  });

  const handleGenerateTimer = async () => {
    if (!formData.productTitle.trim()) {
      toast.error("Please enter a product title");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/timers/generate-ai`, {
        shop_id: SHOP_ID,
        product_title: formData.productTitle,
        collection_title: formData.collectionTitle,
        intent: formData.intent || "Create an urgent countdown timer for our special offer"
      });

      console.log("AI response:", response.data);
      
      if (response.data && response.data.timer_data) {
        onApply(response.data.timer_data);
        toast.success("Timer generated successfully!");
        onOpenChange(false);
      } else {
        console.error("Unexpected response format:", response.data);
        toast.error("Failed to generate timer - invalid response format");
      }
    } catch (error) {
      console.error("Error generating timer:", error);
      console.error("Error response data:", error.response?.data);
      const errorDetail = error.response?.data?.detail || error.message || "Failed to generate timer";
      toast.error(String(errorDetail).substring(0, 100));  // Limit error message length
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            AI Timer Generator
          </DialogTitle>
          <DialogDescription>
            Describe your product or offer, and AI will create the perfect countdown timer
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="product">Product Title *</Label>
            <Input
              id="product"
              placeholder="e.g., Limited Edition Sneakers"
              value={formData.productTitle}
              onChange={(e) => setFormData({ ...formData, productTitle: e.target.value })}
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="collection">Collection (Optional)</Label>
            <Input
              id="collection"
              placeholder="e.g., Summer Sale 2024"
              value={formData.collectionTitle}
              onChange={(e) => setFormData({ ...formData, collectionTitle: e.target.value })}
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="intent">Custom Instructions (Optional)</Label>
            <Textarea
              id="intent"
              placeholder="Tell AI how you want the timer to look and behave..."
              value={formData.intent}
              onChange={(e) => setFormData({ ...formData, intent: e.target.value })}
              disabled={loading}
              rows={3}
            />
          </div>

          <Button
            onClick={handleGenerateTimer}
            disabled={loading || !formData.productTitle.trim()}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Timer
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AITimerDialog;
