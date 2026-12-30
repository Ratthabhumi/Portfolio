/**
 * Work and education, shown on the home page and on About.
 * Keep the three groups apart: what I did myself, what I helped senior engineers with, and what I only used.
 */
export const placement = {
  role: 'Junior Engineer (cooperative education)',
  place: 'Kanematsu Electronics (Thailand) Ltd.',
  when: 'April to October 2026',
  summary: 'Practical infrastructure and network work: PC deployment and migration, Microsoft 365, switches, VLANs and firewalls.',
  groups: [
    {
      name: 'Did myself',
      items: [
        'Imaging, setup, checks and handover for PCs and notebooks. The team deployed about 300 in three months. I did most of the hands-on work, and senior engineers checked it and helped.',
        'Troubleshooting, upgrades, migration and handover for about 100 more PCs, including email, Microsoft 365 and software setup, as part of the same team.',
        'EIMS, my cooperative education project. It is an academic prototype, separate from the company work.',
      ],
    },
    {
      name: 'Helped senior engineers with',
      items: [
        'Installing and configuring Cisco Catalyst switches and setting up VLANs.',
        'Installing and configuring infrastructure equipment, including some server preparation.',
      ],
    },
    {
      name: 'Worked with',
      items: [
        'FortiGate firewalls through the GUI and CLI, FortiAnalyzer, Palo Alto firewalls and Allied Telesis switches.',
        'Windows Server, RAID and Dell iDRAC during server preparation, and replacing parts such as power supplies.',
      ],
    },
  ],
};

export const education = {
  degree: 'B.Eng. Computer Engineering (International Program)',
  place: "King Mongkut's Institute of Technology Ladkrabang (KMITL), Bangkok",
  when: 'Expected graduation: April 2027',
};
