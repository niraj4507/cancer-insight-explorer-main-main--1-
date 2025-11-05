"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Brain, TrendingUp } from "lucide-react";

export default function Prediction() {
  const [formValues, setFormValues] = useState({
    smoking_frequency: "",
    alcohol_consumption: "",
    physical_activity: "",
    diet_type: "",
    sleep_duration: "",
    stress_level: "",
    family_history: "",
    cancer_type_family: "",
    genetic_mutation: "",
    chronic_conditions: "",
  });

  const [prediction, setPrediction] = useState<any>(null);

  // Handle dropdown value changes
  const handleChange = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  // Prediction Logic
  const makePrediction = () => {
    const missing = Object.entries(formValues).filter(([_, v]) => !v);
    if (missing.length > 0) {
      toast.error("Please fill in all fields before predicting");
      return;
    }

    let score = 0;

    // Lifestyle Factors Scoring
    switch (formValues.smoking_frequency) {
      case "None": score += 0; break;
      case "Occasionally (1–2/week)": score += 20; break;
      case "Regular (Daily)": score += 45; break;
      case "Heavy Smoker (Multiple times/day)": score += 70; break;
    }

    switch (formValues.alcohol_consumption) {
      case "None": score += 0; break;
      case "Occasionally (1–2 drinks/week)": score += 10; break;
      case "Regularly (3–5 drinks/week)": score += 25; break;
      case "Heavy Drinker (Daily)": score += 50; break;
    }

    switch (formValues.physical_activity) {
      case "None": score += 40; break;
      case "1–2 times/week": score += 20; break;
      case "3–5 times/week": score -= 10; break;
      case "Daily": score -= 20; break;
    }

    switch (formValues.diet_type) {
      case "High-fat": score += 30; break;
      case "High red meat": score += 20; break;
      case "Balanced": score += 0; break;
      case "Low-fat": score -= 10; break;
      case "Vegetarian/Vegan": score -= 20; break;
    }

    switch (formValues.sleep_duration) {
      case "<5 hours": score += 30; break;
      case "5–7 hours": score += 10; break;
      case "7–9 hours": score -= 5; break;
      case ">9 hours": score += 10; break;
    }

    switch (formValues.stress_level) {
      case "Low": score += 0; break;
      case "Moderate": score += 15; break;
      case "High": score += 35; break;
    }

    // Family & Genetic Factors Scoring
    switch (formValues.family_history) {
      case "Yes": score += 50; break;
      case "No": score += 0; break;
      case "Unknown": score += 20; break;
    }

    switch (formValues.cancer_type_family) {
      case "None": score += 0; break;
      case "Breast": score += 15; break;
      case "Lung": score += 25; break;
      case "Colon": score += 20; break;
      case "Prostate": score += 10; break;
      case "Ovarian": score += 20; break;
      case "Other": score += 10; break;
    }

    switch (formValues.genetic_mutation) {
      case "None Detected": score += 0; break;
      case "BRCA1": score += 50; break;
      case "BRCA2": score += 40; break;
      case "TP53": score += 60; break;
      case "APC": score += 45; break;
      case "Unknown": score += 10; break;
    }

    switch (formValues.chronic_conditions) {
      case "None": score += 0; break;
      case "Diabetes": score += 20; break;
      case "Hypertension": score += 10; break;
      case "Obesity": score += 25; break;
      case "Other": score += 10; break;
    }

    // Risk Level & Recommendations
    let riskLevel = "Low Risk";
    let confidence = 0.8;
    let tips = [
      "Maintain a healthy, balanced diet with fruits and vegetables.",
      "Continue regular exercise (at least 30 mins/day).",
      "Get regular medical checkups and screenings.",
    ];

    if (score > 250) {
      riskLevel = "High Risk";
      confidence = 0.93;
      tips = [
        "Avoid smoking and alcohol completely.",
        "Consult a doctor for a full medical screening.",
        "Maintain a low-fat, high-fiber diet.",
        "Stay active and manage stress effectively.",
      ];
    } else if (score > 150) {
      riskLevel = "Medium Risk";
      confidence = 0.86;
      tips = [
        "Reduce alcohol and processed food intake.",
        "Exercise 4–5 times a week to boost immunity.",
        "Monitor your diet and maintain a healthy body weight.",
        "Schedule periodic health checkups.",
      ];
    }

    setPrediction({
      value: riskLevel,
      confidence,
      details: "Based on lifestyle, genetic, and family history factors",
      tips,
    });

    toast.success("Cancer risk predicted successfully");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Brain className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">Cancer Risk Assessment</h1>
      </div>

      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Lifestyle & Medical Info</CardTitle>
          <CardDescription>
            Fill out the fields below to estimate the overall cancer risk.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Lifestyle Factors */}
          <div>
            <h2 className="text-lg font-semibold mb-2">Lifestyle Factors</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  key: "smoking_frequency",
                  label: "Smoking Frequency",
                  options: [
                    "None",
                    "Occasionally (1–2/week)",
                    "Regular (Daily)",
                    "Heavy Smoker (Multiple times/day)",
                  ],
                },
                {
                  key: "alcohol_consumption",
                  label: "Alcohol Consumption",
                  options: [
                    "None",
                    "Occasionally (1–2 drinks/week)",
                    "Regularly (3–5 drinks/week)",
                    "Heavy Drinker (Daily)",
                  ],
                },
                {
                  key: "physical_activity",
                  label: "Physical Activity",
                  options: ["None", "1–2 times/week", "3–5 times/week", "Daily"],
                },
                {
                  key: "diet_type",
                  label: "Diet Type",
                  options: [
                    "Balanced",
                    "High-fat",
                    "Low-fat",
                    "Vegetarian/Vegan",
                    "High red meat",
                  ],
                },
                {
                  key: "sleep_duration",
                  label: "Sleep Duration",
                  options: ["<5 hours", "5–7 hours", "7–9 hours", ">9 hours"],
                },
                {
                  key: "stress_level",
                  label: "Stress Level",
                  options: ["Low", "Moderate", "High"],
                },
              ].map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label>{field.label}</Label>
                  <Select
                    value={formValues[field.key as keyof typeof formValues]}
                    onValueChange={(v) => handleChange(field.key, v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={`Select ${field.label}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>

          {/* Family & Genetic Factors */}
          <div>
            <h2 className="text-lg font-semibold mb-2">
              Family & Genetic Factors
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  key: "family_history",
                  label: "Family History of Cancer",
                  options: ["Yes", "No", "Unknown"],
                },
                {
                  key: "cancer_type_family",
                  label: "Type of Cancer in Family",
                  options: [
                    "None",
                    "Breast",
                    "Lung",
                    "Colon",
                    "Prostate",
                    "Ovarian",
                    "Other",
                  ],
                },
                {
                  key: "genetic_mutation",
                  label: "Genetic Mutation Status",
                  options: [
                    "None Detected",
                    "BRCA1",
                    "BRCA2",
                    "TP53",
                    "APC",
                    "Unknown",
                  ],
                },
                {
                  key: "chronic_conditions",
                  label: "Chronic Conditions",
                  options: ["None", "Diabetes", "Hypertension", "Obesity", "Other"],
                },
              ].map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label>{field.label}</Label>
                  <Select
                    value={formValues[field.key as keyof typeof formValues]}
                    onValueChange={(v) => handleChange(field.key, v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={`Select ${field.label}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>

          <Button onClick={makePrediction} size="lg" className="mt-4">
            <TrendingUp className="h-4 w-4 mr-2" />
            Predict Cancer Risk
          </Button>
        </CardContent>
      </Card>

      {/* Prediction Result */}
      {prediction && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-primary" />
              Risk Assessment Result
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="text-center p-8 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl">
              <p className="text-sm text-muted-foreground mb-2">
                Predicted Cancer Risk
              </p>
              <p className="text-5xl font-bold text-primary mb-4">
                {prediction.value}
              </p>
              <p className="text-lg text-muted-foreground">
                {prediction.details}
              </p>
            </div>

            {/* Confidence Bar */}
            <div className="mt-6">
              <p className="text-center text-sm text-muted-foreground">
                Confidence: {(prediction.confidence * 100).toFixed(1)}%
              </p>
              <div className="mt-2 w-full bg-muted rounded-full h-2">
                <div
                  className="bg-secondary h-2 rounded-full transition-all"
                  style={{ width: `${prediction.confidence * 100}%` }}
                />
              </div>
            </div>

            {/* Tips Section */}
            <div className="mt-8 bg-background p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-primary mb-3 text-center">
                🩺 Health Tips for You
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                {prediction.tips.map((tip: string, idx: number) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
