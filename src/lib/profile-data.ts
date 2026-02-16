// ===== COLLEGES WITH CAMPUSES =====
export interface CollegeOption {
    name: string
    campus: string
    city: string
    type: 'IIT' | 'NIT' | 'IIIT' | 'Private' | 'State' | 'Central' | 'Deemed'
}

export const COLLEGES: CollegeOption[] = [
    // NMIMS
    { name: 'NMIMS University', campus: 'Vile Parle, Mumbai', city: 'Mumbai', type: 'Deemed' },
    { name: 'NMIMS University', campus: 'Navi Mumbai', city: 'Navi Mumbai', type: 'Deemed' },
    { name: 'NMIMS University', campus: 'Shirpur', city: 'Shirpur', type: 'Deemed' },
    { name: 'NMIMS University', campus: 'Bengaluru', city: 'Bengaluru', type: 'Deemed' },
    { name: 'NMIMS University', campus: 'Hyderabad', city: 'Hyderabad', type: 'Deemed' },
    { name: 'NMIMS University', campus: 'Indore', city: 'Indore', type: 'Deemed' },
    { name: 'NMIMS University', campus: 'Chandigarh', city: 'Chandigarh', type: 'Deemed' },
    // IITs
    { name: 'IIT Bombay', campus: 'Powai, Mumbai', city: 'Mumbai', type: 'IIT' },
    { name: 'IIT Delhi', campus: 'Hauz Khas, New Delhi', city: 'New Delhi', type: 'IIT' },
    { name: 'IIT Madras', campus: 'Chennai', city: 'Chennai', type: 'IIT' },
    { name: 'IIT Kanpur', campus: 'Kanpur', city: 'Kanpur', type: 'IIT' },
    { name: 'IIT Kharagpur', campus: 'Kharagpur', city: 'Kharagpur', type: 'IIT' },
    { name: 'IIT Roorkee', campus: 'Roorkee', city: 'Roorkee', type: 'IIT' },
    { name: 'IIT Guwahati', campus: 'Guwahati', city: 'Guwahati', type: 'IIT' },
    { name: 'IIT Hyderabad', campus: 'Sangareddy', city: 'Hyderabad', type: 'IIT' },
    { name: 'IIT Indore', campus: 'Simrol, Indore', city: 'Indore', type: 'IIT' },
    { name: 'IIT BHU', campus: 'Varanasi', city: 'Varanasi', type: 'IIT' },
    { name: 'IIT Gandhinagar', campus: 'Gandhinagar', city: 'Gandhinagar', type: 'IIT' },
    { name: 'IIT Patna', campus: 'Bihta, Patna', city: 'Patna', type: 'IIT' },
    { name: 'IIT Jodhpur', campus: 'Karwar, Jodhpur', city: 'Jodhpur', type: 'IIT' },
    { name: 'IIT Mandi', campus: 'Kamand, Mandi', city: 'Mandi', type: 'IIT' },
    { name: 'IIT Ropar', campus: 'Rupnagar', city: 'Rupnagar', type: 'IIT' },
    { name: 'IIT Tirupati', campus: 'Tirupati', city: 'Tirupati', type: 'IIT' },
    { name: 'IIT Dhanbad', campus: 'Dhanbad', city: 'Dhanbad', type: 'IIT' },
    { name: 'IIT Bhilai', campus: 'Sejbahar, Raipur', city: 'Raipur', type: 'IIT' },
    { name: 'IIT Dharwad', campus: 'Dharwad', city: 'Dharwad', type: 'IIT' },
    { name: 'IIT Goa', campus: 'Ponda, Goa', city: 'Goa', type: 'IIT' },
    { name: 'IIT Jammu', campus: 'Jagti, Jammu', city: 'Jammu', type: 'IIT' },
    { name: 'IIT Palakkad', campus: 'Palakkad', city: 'Palakkad', type: 'IIT' },
    // NITs
    { name: 'NIT Trichy', campus: 'Tiruchirappalli', city: 'Tiruchirappalli', type: 'NIT' },
    { name: 'NIT Warangal', campus: 'Warangal', city: 'Warangal', type: 'NIT' },
    { name: 'NIT Surathkal', campus: 'Surathkal, Mangalore', city: 'Mangalore', type: 'NIT' },
    { name: 'NIT Calicut', campus: 'Kozhikode', city: 'Kozhikode', type: 'NIT' },
    { name: 'NIT Rourkela', campus: 'Rourkela', city: 'Rourkela', type: 'NIT' },
    { name: 'NIT Durgapur', campus: 'Durgapur', city: 'Durgapur', type: 'NIT' },
    { name: 'NIT Jaipur (MNIT)', campus: 'Jaipur', city: 'Jaipur', type: 'NIT' },
    { name: 'NIT Allahabad (MNNIT)', campus: 'Prayagraj', city: 'Prayagraj', type: 'NIT' },
    { name: 'NIT Nagpur (VNIT)', campus: 'Nagpur', city: 'Nagpur', type: 'NIT' },
    { name: 'NIT Surat (SVNIT)', campus: 'Surat', city: 'Surat', type: 'NIT' },
    { name: 'NIT Bhopal (MANIT)', campus: 'Bhopal', city: 'Bhopal', type: 'NIT' },
    { name: 'NIT Kurukshetra', campus: 'Kurukshetra', city: 'Kurukshetra', type: 'NIT' },
    { name: 'NIT Hamirpur', campus: 'Hamirpur', city: 'Hamirpur', type: 'NIT' },
    { name: 'NIT Silchar', campus: 'Silchar', city: 'Silchar', type: 'NIT' },
    { name: 'NIT Srinagar', campus: 'Srinagar', city: 'Srinagar', type: 'NIT' },
    // IIITs
    { name: 'IIIT Hyderabad', campus: 'Gachibowli, Hyderabad', city: 'Hyderabad', type: 'IIIT' },
    { name: 'IIIT Bangalore', campus: 'Electronic City, Bengaluru', city: 'Bengaluru', type: 'IIIT' },
    { name: 'IIIT Delhi', campus: 'Okhla, New Delhi', city: 'New Delhi', type: 'IIIT' },
    { name: 'IIIT Allahabad', campus: 'Prayagraj', city: 'Prayagraj', type: 'IIIT' },
    { name: 'IIIT Lucknow', campus: 'Lucknow', city: 'Lucknow', type: 'IIIT' },
    // Top Private
    { name: 'BITS Pilani', campus: 'Pilani', city: 'Pilani', type: 'Private' },
    { name: 'BITS Pilani', campus: 'Goa Campus', city: 'Zuarinagar', type: 'Private' },
    { name: 'BITS Pilani', campus: 'Hyderabad Campus', city: 'Hyderabad', type: 'Private' },
    { name: 'BITS Pilani', campus: 'Dubai Campus', city: 'Dubai', type: 'Private' },
    { name: 'VIT Vellore', campus: 'Vellore', city: 'Vellore', type: 'Private' },
    { name: 'VIT Vellore', campus: 'Chennai Campus', city: 'Chennai', type: 'Private' },
    { name: 'VIT Vellore', campus: 'AP Campus', city: 'Amaravati', type: 'Private' },
    { name: 'VIT Vellore', campus: 'Bhopal Campus', city: 'Bhopal', type: 'Private' },
    { name: 'SRM Institute', campus: 'Kattankulathur, Chennai', city: 'Chennai', type: 'Private' },
    { name: 'SRM Institute', campus: 'Ramapuram, Chennai', city: 'Chennai', type: 'Private' },
    { name: 'SRM Institute', campus: 'Amaravati, AP', city: 'Amaravati', type: 'Private' },
    { name: 'Manipal Institute of Technology', campus: 'Manipal', city: 'Manipal', type: 'Private' },
    { name: 'Manipal University Jaipur', campus: 'Jaipur', city: 'Jaipur', type: 'Private' },
    { name: 'Thapar Institute', campus: 'Patiala', city: 'Patiala', type: 'Private' },
    { name: 'Amity University', campus: 'Noida', city: 'Noida', type: 'Private' },
    { name: 'Amity University', campus: 'Mumbai', city: 'Mumbai', type: 'Private' },
    { name: 'Amity University', campus: 'Lucknow', city: 'Lucknow', type: 'Private' },
    { name: 'Lovely Professional University', campus: 'Phagwara, Punjab', city: 'Phagwara', type: 'Private' },
    { name: 'Christ University', campus: 'Bengaluru', city: 'Bengaluru', type: 'Private' },
    { name: 'Symbiosis International', campus: 'Pune', city: 'Pune', type: 'Deemed' },
    { name: 'Jadavpur University', campus: 'Kolkata', city: 'Kolkata', type: 'State' },
    { name: 'Anna University', campus: 'Guindy, Chennai', city: 'Chennai', type: 'State' },
    { name: 'Pune University (SPPU)', campus: 'Pune', city: 'Pune', type: 'State' },
    { name: 'Mumbai University', campus: 'Mumbai', city: 'Mumbai', type: 'State' },
    { name: 'Delhi University', campus: 'New Delhi', city: 'New Delhi', type: 'Central' },
    { name: 'BHU', campus: 'Varanasi', city: 'Varanasi', type: 'Central' },
    { name: 'Chandigarh University', campus: 'Gharuan, Mohali', city: 'Mohali', type: 'Private' },
    { name: 'Shiv Nadar University', campus: 'Greater Noida', city: 'Greater Noida', type: 'Private' },
    { name: 'PES University', campus: 'Bengaluru', city: 'Bengaluru', type: 'Private' },
    { name: 'RV College', campus: 'Bengaluru', city: 'Bengaluru', type: 'Private' },
    { name: 'DJ Sanghvi', campus: 'Vile Parle, Mumbai', city: 'Mumbai', type: 'Private' },
    { name: 'VJTI Mumbai', campus: 'Matunga, Mumbai', city: 'Mumbai', type: 'State' },
    { name: 'COEP Pune', campus: 'Shivajinagar, Pune', city: 'Pune', type: 'State' },
    { name: 'SPIT Mumbai', campus: 'Andheri, Mumbai', city: 'Mumbai', type: 'Private' },
    { name: 'DA-IICT', campus: 'Gandhinagar', city: 'Gandhinagar', type: 'Private' },
    { name: 'IIITDM Kancheepuram', campus: 'Chennai', city: 'Chennai', type: 'IIIT' },
    { name: 'Ashoka University', campus: 'Sonipat, Haryana', city: 'Sonipat', type: 'Private' },
    { name: 'FLAME University', campus: 'Pune', city: 'Pune', type: 'Private' },
    { name: 'NMIMS MPSTME', campus: 'Vile Parle, Mumbai', city: 'Mumbai', type: 'Deemed' },
    { name: 'NMIMS STME', campus: 'Navi Mumbai', city: 'Navi Mumbai', type: 'Deemed' },
    { name: 'Plaksha University', campus: 'Mohali', city: 'Mohali', type: 'Private' },
]

export function searchColleges(query: string): CollegeOption[] {
    if (!query || query.length < 2) return []
    const q = query.toLowerCase()
    return COLLEGES
        .filter(c =>
            c.name.toLowerCase().includes(q) ||
            c.campus.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q) ||
            c.type.toLowerCase().includes(q)
        )
        .slice(0, 8)
}

// ===== DEGREES WITH SPECIALIZATIONS =====
export interface DegreeOption {
    degree: string
    specialization: string
    category: 'Engineering' | 'Business' | 'Science' | 'Arts' | 'Design' | 'Law' | 'Medicine' | 'Other'
}

export const DEGREES: DegreeOption[] = [
    // Engineering
    { degree: 'B.Tech', specialization: 'Computer Science & Engineering', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Information Technology', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'CSE (AI & ML)', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'CSE (Data Science)', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'CSE (Cybersecurity)', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'CSE (Cloud Computing)', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Electronics & Communication', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Electrical Engineering', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Mechanical Engineering', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Civil Engineering', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Chemical Engineering', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Aerospace Engineering', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Biotechnology', category: 'Engineering' },
    { degree: 'B.Tech', specialization: 'Robotics & Automation', category: 'Engineering' },
    { degree: 'B.E.', specialization: 'Computer Science', category: 'Engineering' },
    { degree: 'B.E.', specialization: 'Information Technology', category: 'Engineering' },
    { degree: 'B.E.', specialization: 'Electronics', category: 'Engineering' },
    { degree: 'B.E.', specialization: 'Mechanical', category: 'Engineering' },
    { degree: 'M.Tech', specialization: 'Computer Science', category: 'Engineering' },
    { degree: 'M.Tech', specialization: 'AI & Machine Learning', category: 'Engineering' },
    { degree: 'M.Tech', specialization: 'Data Science', category: 'Engineering' },
    { degree: 'M.Tech', specialization: 'Software Engineering', category: 'Engineering' },
    { degree: 'M.Tech', specialization: 'VLSI Design', category: 'Engineering' },
    // Business
    { degree: 'BBA', specialization: 'General', category: 'Business' },
    { degree: 'BBA', specialization: 'Finance', category: 'Business' },
    { degree: 'BBA', specialization: 'Marketing', category: 'Business' },
    { degree: 'BBA', specialization: 'International Business', category: 'Business' },
    { degree: 'BBA', specialization: 'Entrepreneurship', category: 'Business' },
    { degree: 'BBA', specialization: 'Business Analytics', category: 'Business' },
    { degree: 'BBA', specialization: 'Human Resource', category: 'Business' },
    { degree: 'MBA', specialization: 'Finance', category: 'Business' },
    { degree: 'MBA', specialization: 'Marketing', category: 'Business' },
    { degree: 'MBA', specialization: 'Operations', category: 'Business' },
    { degree: 'MBA', specialization: 'HR', category: 'Business' },
    { degree: 'MBA', specialization: 'Business Analytics', category: 'Business' },
    { degree: 'MBA', specialization: 'Tech Management', category: 'Business' },
    { degree: 'B.Com', specialization: 'General', category: 'Business' },
    { degree: 'B.Com', specialization: 'Honors', category: 'Business' },
    { degree: 'B.Com', specialization: 'Accounting & Finance', category: 'Business' },
    { degree: 'BCA', specialization: 'General', category: 'Science' },
    { degree: 'BCA', specialization: 'Cloud Computing', category: 'Science' },
    { degree: 'BCA', specialization: 'AI & ML', category: 'Science' },
    { degree: 'MCA', specialization: 'General', category: 'Science' },
    { degree: 'MCA', specialization: 'Data Science', category: 'Science' },
    // Science
    { degree: 'B.Sc', specialization: 'Computer Science', category: 'Science' },
    { degree: 'B.Sc', specialization: 'Data Science', category: 'Science' },
    { degree: 'B.Sc', specialization: 'IT', category: 'Science' },
    { degree: 'B.Sc', specialization: 'Physics', category: 'Science' },
    { degree: 'B.Sc', specialization: 'Mathematics', category: 'Science' },
    { degree: 'B.Sc', specialization: 'Statistics', category: 'Science' },
    { degree: 'M.Sc', specialization: 'Computer Science', category: 'Science' },
    { degree: 'M.Sc', specialization: 'Data Science', category: 'Science' },
    // Design
    { degree: 'B.Des', specialization: 'UI/UX Design', category: 'Design' },
    { degree: 'B.Des', specialization: 'Product Design', category: 'Design' },
    { degree: 'B.Des', specialization: 'Communication Design', category: 'Design' },
    { degree: 'M.Des', specialization: 'Interaction Design', category: 'Design' },
    // Arts
    { degree: 'BA', specialization: 'Economics', category: 'Arts' },
    { degree: 'BA', specialization: 'Psychology', category: 'Arts' },
    { degree: 'BA', specialization: 'Liberal Arts', category: 'Arts' },
    { degree: 'MA', specialization: 'Economics', category: 'Arts' },
    // Law
    { degree: 'B.A. LL.B', specialization: 'Law', category: 'Law' },
    { degree: 'BBA LL.B', specialization: 'Business Law', category: 'Law' },
    // Integrated
    { degree: 'B.Tech + M.Tech (Dual)', specialization: 'Computer Science', category: 'Engineering' },
    { degree: 'B.Tech + MBA (Dual)', specialization: 'Tech Management', category: 'Engineering' },
    { degree: 'Integrated M.Sc', specialization: 'Mathematics & Computing', category: 'Science' },
]

export function searchDegrees(query: string): DegreeOption[] {
    if (!query || query.length < 1) return DEGREES.slice(0, 10)
    const q = query.toLowerCase()
    return DEGREES
        .filter(d =>
            d.degree.toLowerCase().includes(q) ||
            d.specialization.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q) ||
            `${d.degree} in ${d.specialization}`.toLowerCase().includes(q) ||
            `${d.degree} ${d.specialization}`.toLowerCase().includes(q)
        )
        .slice(0, 8)
}

// ===== SKILLS =====
export interface SkillOption {
    name: string
    category: 'Frontend' | 'Backend' | 'Mobile' | 'AI/ML' | 'Database' | 'DevOps' | 'Design' | 'Languages' | 'Blockchain' | 'Other'
    icon: string
}

export const SKILLS: SkillOption[] = [
    // Frontend
    { name: 'React', category: 'Frontend', icon: '⚛️' },
    { name: 'Next.js', category: 'Frontend', icon: '▲' },
    { name: 'Vue.js', category: 'Frontend', icon: '💚' },
    { name: 'Angular', category: 'Frontend', icon: '🅰️' },
    { name: 'Svelte', category: 'Frontend', icon: '🔥' },
    { name: 'HTML/CSS', category: 'Frontend', icon: '🌐' },
    { name: 'Tailwind CSS', category: 'Frontend', icon: '💨' },
    { name: 'TypeScript', category: 'Frontend', icon: '📘' },
    { name: 'JavaScript', category: 'Frontend', icon: '💛' },
    // Backend
    { name: 'Node.js', category: 'Backend', icon: '💚' },
    { name: 'Express.js', category: 'Backend', icon: '🚂' },
    { name: 'Django', category: 'Backend', icon: '🎸' },
    { name: 'Flask', category: 'Backend', icon: '🧪' },
    { name: 'FastAPI', category: 'Backend', icon: '⚡' },
    { name: 'Spring Boot', category: 'Backend', icon: '🌱' },
    { name: 'Ruby on Rails', category: 'Backend', icon: '💎' },
    { name: 'Go', category: 'Backend', icon: '🐹' },
    { name: 'Rust', category: 'Backend', icon: '🦀' },
    { name: 'GraphQL', category: 'Backend', icon: '📊' },
    { name: 'REST APIs', category: 'Backend', icon: '🔌' },
    // Mobile
    { name: 'React Native', category: 'Mobile', icon: '📱' },
    { name: 'Flutter', category: 'Mobile', icon: '🦋' },
    { name: 'Swift', category: 'Mobile', icon: '🍎' },
    { name: 'Kotlin', category: 'Mobile', icon: '🤖' },
    { name: 'SwiftUI', category: 'Mobile', icon: '📲' },
    // AI/ML
    { name: 'Python', category: 'AI/ML', icon: '🐍' },
    { name: 'TensorFlow', category: 'AI/ML', icon: '🧠' },
    { name: 'PyTorch', category: 'AI/ML', icon: '🔥' },
    { name: 'OpenAI API', category: 'AI/ML', icon: '🤖' },
    { name: 'LangChain', category: 'AI/ML', icon: '🔗' },
    { name: 'Computer Vision', category: 'AI/ML', icon: '👁️' },
    { name: 'NLP', category: 'AI/ML', icon: '💬' },
    { name: 'Scikit-learn', category: 'AI/ML', icon: '📊' },
    { name: 'Pandas', category: 'AI/ML', icon: '🐼' },
    { name: 'Data Science', category: 'AI/ML', icon: '📈' },
    { name: 'Gemini API', category: 'AI/ML', icon: '✨' },
    // Database
    { name: 'PostgreSQL', category: 'Database', icon: '🐘' },
    { name: 'MongoDB', category: 'Database', icon: '🍃' },
    { name: 'MySQL', category: 'Database', icon: '🐬' },
    { name: 'Redis', category: 'Database', icon: '🔴' },
    { name: 'Supabase', category: 'Database', icon: '⚡' },
    { name: 'Firebase', category: 'Database', icon: '🔥' },
    // DevOps
    { name: 'Docker', category: 'DevOps', icon: '🐳' },
    { name: 'Kubernetes', category: 'DevOps', icon: '☸️' },
    { name: 'AWS', category: 'DevOps', icon: '☁️' },
    { name: 'GCP', category: 'DevOps', icon: '🌩️' },
    { name: 'Azure', category: 'DevOps', icon: '🔵' },
    { name: 'CI/CD', category: 'DevOps', icon: '🔄' },
    { name: 'Git', category: 'DevOps', icon: '📦' },
    { name: 'Linux', category: 'DevOps', icon: '🐧' },
    { name: 'Vercel', category: 'DevOps', icon: '▲' },
    { name: 'Netlify', category: 'DevOps', icon: '🌐' },
    // Design
    { name: 'Figma', category: 'Design', icon: '🎨' },
    { name: 'UI/UX Design', category: 'Design', icon: '🖌️' },
    { name: 'Adobe XD', category: 'Design', icon: '✏️' },
    { name: 'Canva', category: 'Design', icon: '🎯' },
    // Languages
    { name: 'C', category: 'Languages', icon: '🔧' },
    { name: 'C++', category: 'Languages', icon: '⚙️' },
    { name: 'Java', category: 'Languages', icon: '☕' },
    { name: 'C#', category: 'Languages', icon: '🎮' },
    { name: 'R', category: 'Languages', icon: '📊' },
    { name: 'MATLAB', category: 'Languages', icon: '🧮' },
    { name: 'Solidity', category: 'Blockchain', icon: '💎' },
    // Blockchain
    { name: 'Web3', category: 'Blockchain', icon: '🌐' },
    { name: 'Ethereum', category: 'Blockchain', icon: '💎' },
    { name: 'Smart Contracts', category: 'Blockchain', icon: '📜' },
    // Other
    { name: 'IoT', category: 'Other', icon: '📡' },
    { name: 'AR/VR', category: 'Other', icon: '🥽' },
    { name: 'Game Development', category: 'Other', icon: '🎮' },
    { name: 'Unity', category: 'Other', icon: '🎮' },
    { name: 'Unreal Engine', category: 'Other', icon: '🎯' },
    { name: 'Three.js', category: 'Other', icon: '🌐' },
    { name: 'Blender', category: 'Other', icon: '🧊' },
]

export function searchSkills(query: string): SkillOption[] {
    if (!query) return SKILLS.slice(0, 12)
    const q = query.toLowerCase()
    return SKILLS
        .filter(s =>
            s.name.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
        )
        .slice(0, 10)
}

export const SKILL_CATEGORIES = [...new Set(SKILLS.map(s => s.category))]
