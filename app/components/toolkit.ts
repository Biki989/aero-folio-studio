import {
  Activity, Binary, Boxes, BrainCircuit, Container, Database, Flame, Workflow,
} from "lucide-react";

export const skills = [
  { name: "Python", Icon: Binary, color: "#397dc5", tint: "#a5dbf7" },
  { name: "PyTorch", Icon: Flame, color: "#bc4b2c", tint: "#ffbb91" },
  { name: "SQL", Icon: Database, color: "#256f9a", tint: "#95dded" },
  { name: "scikit-learn", Icon: BrainCircuit, color: "#a96015", tint: "#ffdd9d" },
  { name: "Docker", Icon: Container, color: "#1675a6", tint: "#9de4ff" },
  { name: "NumPy", Icon: Boxes, color: "#39779c", tint: "#a2caff" },
  { name: "OpenCV", Icon: Workflow, color: "#34784c", tint: "#b7ebbe" },
  { name: "Pandas", Icon: Activity, color: "#6f5899", tint: "#c7bcea" },
] as const;

export const categories = [
  { name: "Programming", project: { key: "food", title: "Food Detection & Nutrient Analysis" }, Icon: Binary, tools: ["Python", "SQL", "NumPy", "Pandas"] },
  { name: "Machine learning", project: { key: "mri", title: "Brain MRI & Explainable AI" }, Icon: BrainCircuit, tools: ["PyTorch", "scikit-learn", "Transformers"] },
  { name: "MLOps", project: { key: "attendance", title: "QR & Face Attendance" }, Icon: Workflow, tools: ["Docker", "OpenCV", "AWS"] },
] as const;

export const technologies = ["Python", "C++", "Java", "SQL", "PyTorch", "TensorFlow", "MONAI", "OpenCV", "scikit-learn", "Hugging Face", "Flask", "FastAPI", "Streamlit", "MongoDB", "Git", "Docker", "Kubernetes", "AWS", "NumPy", "Pandas"] as const;
