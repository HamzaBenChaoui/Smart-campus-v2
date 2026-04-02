const schedule = {
  filiere: 'IL',
  semestre: 'S1',
  semaine: [
    {
      day: 'Lundi',
      slots: [
        {
          id: '1',
          time: '08:30 - 10:30',
          subject: 'Développement Mobile',
          room: 'Labo 1',
          professor: 'M. Benali'
        },
        {
          id: '2',
          time: '10:45 - 12:45',
          subject: 'Bases de Données',
          room: 'Amphi C',
          professor: 'Mme. Idrissi'
        },
        {
          id: '3',
          time: '14:30 - 16:30',
          subject: 'Génie Logiciel',
          room: 'B204',
          professor: 'M. Alaoui'
        }
      ]
    },
    {
      day: 'Mardi',
      slots: [
        {
          id: '4',
          time: '08:30 - 10:30',
          subject: 'Cloud Computing',
          room: 'A102',
          professor: 'M. Chafik'
        },
        {
          id: '5',
          time: '10:45 - 12:45',
          subject: 'Technologies Web',
          room: 'Labo 2',
          professor: 'M. Tazi'
        }
      ]
    },
    {
      day: 'Mercredi',
      slots: [
        {
          id: '6',
          time: '08:30 - 12:45',
          subject: 'Projet Intégré',
          room: 'Salle B301',
          professor: 'Mme. Saidi'
        }
      ]
    },
    {
      day: 'Jeudi',
      slots: [
        {
          id: '7',
          time: '14:30 - 18:30',
          subject: 'Intelligence Artificielle',
          room: 'Amphi A',
          professor: 'M. Kettani'
        }
      ]
    },
    {
      day: 'Vendredi',
      slots: [
        {
          id: '8',
          time: '08:30 - 10:30',
          subject: 'Communication',
          room: 'C205',
          professor: 'Mme. Rami'
        },
        {
          id: '9',
          time: '10:45 - 12:45',
          subject: 'Anglais',
          room: 'C205',
          professor: 'M. Smith'
        }
      ]
    }
  ]
};

export default schedule;
