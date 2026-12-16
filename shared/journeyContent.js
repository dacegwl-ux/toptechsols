export const ARCHITECTURE_STAGES = [
  ['Frontend','User interface','monitor-code','React · Next.js · TypeScript · Tailwind CSS'],
  ['Backend','Business logic','code','Node.js · Express · Python'],
  ['API','Integration layer','layers','REST APIs · Authentication'],
  ['Database','Data management','lock','MariaDB · MongoDB · PostgreSQL'],
  ['Cloud','Deployment','cloud','GitHub · Cloud hosting'],
  ['End user','Connected experience','smartphone','Web · Mobile · Desktop'],
].map(([title,text,icon,technology])=>({title,text,icon,technology}));
export const PROCESS_STEPS = [
  ['Discovery & Consultation','Understand the business problem and desired outcomes.','messages'],
  ['Planning & Requirements','Agree scope, features, technology and delivery priorities.','file-text'],
  ['UI/UX Design','Design clear interfaces and validate the user journey.','pen-tool'],
  ['Full-Stack Development','Develop the interface, backend and integrations.','code'],
  ['Testing & Deployment','Test the application and prepare a reliable launch.','rocket'],
  ['Maintenance & Support','Agree ongoing maintenance and improvement needs.','headset'],
].map(([title,text,icon])=>({title,text,icon}));
