import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { listScouts, updateEmailSettings, type Scout } from "@/services/scoutApi";
import { motion } from "framer-motion";
import { Mail, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

const Settings = () => {
  const { toast } = useToast();
  const [scouts, setScouts] = useState<Scout[]>([]);
  const [isLoadingScouts, setIsLoadingScouts] = useState(false);
  const [selectedScoutId, setSelectedScoutId] = useState<string>("");
  const [skipEmail, setSkipEmail] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [subscribersToAdd, setSubscribersToAdd] = useState<string[]>([]);
  const [subscribersToRemove, setSubscribersToRemove] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch scouts on component mount
  useEffect(() => {
    fetchScouts();
  }, []);

  const fetchScouts = async () => {
    setIsLoadingScouts(true);
    try {
      const response = await listScouts();
      setScouts(response.scouts);
    } catch (error: any) {
      toast({
        title: "Error Loading Scouts",
        description: error.message || "Failed to fetch scouts",
        variant: "destructive",
      });
    } finally {
      setIsLoadingScouts(false);
    }
  };

  const handleAddEmail = () => {
    const email = emailInput.trim();
    if (!email) return;

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    if (subscribersToAdd.includes(email)) {
      toast({
        title: "Duplicate Email",
        description: "This email is already in the list",
        variant: "destructive",
      });
      return;
    }

    setSubscribersToAdd([...subscribersToAdd, email]);
    setEmailInput("");
  };

  const handleRemoveFromAddList = (email: string) => {
    setSubscribersToAdd(subscribersToAdd.filter(e => e !== email));
  };

  const handleAddToRemoveList = () => {
    const email = emailInput.trim();
    if (!email) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    if (subscribersToRemove.includes(email)) {
      toast({
        title: "Duplicate Email",
        description: "This email is already in the removal list",
        variant: "destructive",
      });
      return;
    }

    setSubscribersToRemove([...subscribersToRemove, email]);
    setEmailInput("");
  };

  const handleRemoveFromRemoveList = (email: string) => {
    setSubscribersToRemove(subscribersToRemove.filter(e => e !== email));
  };

  const handleSubmit = async () => {
    if (!selectedScoutId) {
      toast({
        title: "No Scout Selected",
        description: "Please enter a Scout ID",
        variant: "destructive",
      });
      return;
    }

    if (!skipEmail && subscribersToAdd.length === 0 && subscribersToRemove.length === 0) {
      toast({
        title: "No Changes",
        description: "Please make at least one change to submit",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const settings: any = {};
      
      if (skipEmail !== undefined) {
        settings.skip_email = skipEmail;
      }
      
      if (subscribersToAdd.length > 0) {
        settings.subscribers_to_add = subscribersToAdd;
      }
      
      if (subscribersToRemove.length > 0) {
        settings.subscribers_to_remove = subscribersToRemove;
      }

      const response = await updateEmailSettings(selectedScoutId, settings);

      toast({
        title: "Settings Updated",
        description: response.message,
      });

      // Reset form
      setSubscribersToAdd([]);
      setSubscribersToRemove([]);
      setEmailInput("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update email settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-8">
              <h1 className="font-serif text-4xl font-bold text-foreground mb-2">
                Email Settings
              </h1>
              <p className="text-muted-foreground">
                Manage email notifications and subscribers for your scouts
              </p>
            </div>

            <div className="space-y-6">
              {/* Scout ID Input */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Scout Selection</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={fetchScouts}
                      disabled={isLoadingScouts}
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingScouts ? 'animate-spin' : ''}`} />
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Select a scout from your active scouts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="scoutSelect">Select Scout</Label>
                    <Select value={selectedScoutId} onValueChange={setSelectedScoutId}>
                      <SelectTrigger id="scoutSelect" className="max-w-2xl">
                        <SelectValue placeholder={isLoadingScouts ? "Loading scouts..." : "Select a scout"} />
                      </SelectTrigger>
                      <SelectContent className="max-w-2xl">
                        {scouts.length === 0 && !isLoadingScouts ? (
                          <SelectItem value="no-scouts" disabled>
                            No scouts available
                          </SelectItem>
                        ) : (
                          scouts.map((scout) => (
                            <SelectItem key={scout.id} value={scout.id}>
                              {scout.display_name} - {scout.query.substring(0, 40)}{scout.query.length > 40 ? '...' : ''}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {selectedScoutId && (
                      <div className="mt-3 p-3 bg-secondary rounded-lg max-w-2xl">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Selected Scout</p>
                        <p className="text-sm font-mono text-foreground break-all">{selectedScoutId}</p>
                        {scouts.find(s => s.id === selectedScoutId) && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Status: <span className="capitalize">{scouts.find(s => s.id === selectedScoutId)?.status}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Email Notifications Toggle */}
              <Card>
                <CardHeader>
                  <CardTitle>Email Notifications</CardTitle>
                  <CardDescription>
                    Enable or disable email notifications for this scout
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="skip-email">Skip Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        When enabled, no emails will be sent for this scout
                      </p>
                    </div>
                    <Switch
                      id="skip-email"
                      checked={skipEmail}
                      onCheckedChange={setSkipEmail}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Add Subscribers */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    Add Subscribers
                  </CardTitle>
                  <CardDescription>
                    Add email addresses to receive notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="email@example.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddEmail()}
                    />
                    <Button onClick={handleAddEmail} size="icon">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {subscribersToAdd.length > 0 && (
                    <div className="space-y-2">
                      <Label>Emails to Add ({subscribersToAdd.length})</Label>
                      <div className="space-y-2">
                        {subscribersToAdd.map((email) => (
                          <div
                            key={email}
                            className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                          >
                            <span className="text-sm">{email}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveFromAddList(email)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Remove Subscribers */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trash2 className="w-5 h-5" />
                    Remove Subscribers
                  </CardTitle>
                  <CardDescription>
                    Remove email addresses from receiving notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="email@example.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddToRemoveList()}
                    />
                    <Button onClick={handleAddToRemoveList} size="icon" variant="destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {subscribersToRemove.length > 0 && (
                    <div className="space-y-2">
                      <Label>Emails to Remove ({subscribersToRemove.length})</Label>
                      <div className="space-y-2">
                        {subscribersToRemove.map((email) => (
                          <div
                            key={email}
                            className="flex items-center justify-between p-3 bg-destructive/10 rounded-lg"
                          >
                            <span className="text-sm">{email}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveFromRemoveList(email)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Submit Button */}
              <div className="flex justify-end gap-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubscribersToAdd([]);
                    setSubscribersToRemove([]);
                    setEmailInput("");
                    setSkipEmail(false);
                  }}
                >
                  Reset
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="bg-[#8b6f47] hover:bg-[#7a5f3a]"
                >
                  {isLoading ? "Updating..." : "Update Settings"}
                </Button>
              </div>

              {/* Info Card */}
              <Card className="border-[#8b6f47]/20 bg-[#8b6f47]/5">
                <CardHeader>
                  <CardTitle className="text-base">Permissions</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p>• Scout creators can update all settings and manage all subscribers</p>
                  <p>• Non-creators can only unsubscribe themselves</p>
                  <p>• Maximum 200 subscribers per request</p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Settings;
