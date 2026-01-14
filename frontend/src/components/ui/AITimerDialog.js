import { useState } from "react";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "./ui/select";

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
      const res = await axios.post(`${API}/timers/generate-ai`, {
        shop_id: SHOP_ID,
        product_title: formData.productTitle,
        collection_title: formData.collectionTitle,
        intent:
          formData.intent ||
          "Create an urgent countdown timer for our special offer"
      });

      onApply(res.data.timer_data);
      toast.success("Timer generated!");
      onOpenChange(false);
    } catch (err) {
      toast.error("AI generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Timer Generator
          </DialogTitle>
          <DialogDescription>
            AI creates a countdown timer for your product
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Product Title *</Label>
            <Input
              value={formData.productTitle}
              onChange={(e) =>
                setFormData({ ...formData, productTitle: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Collection</Label>
            <Input
              value={formData.collectionTitle}
              onChange={(e) =>
                setFormData({ ...formData, collectionTitle: e.target.value })
              }
            />
          </div>

          {/*  WORKING SELECT */}
          <div>
            <Label>Timer Intent</Label>
            <Select
              value={formData.intent}
              onValueChange={(value) =>
                setFormData({ ...formData, intent: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose intent" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="Urgency">Urgency</SelectItem>
                <SelectItem value="Flash Sale">Flash Sale</SelectItem>
                <SelectItem value="Limited Stock">Limited Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleGenerateTimer}
            disabled={loading}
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
