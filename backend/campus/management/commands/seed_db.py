import random
from datetime import time
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from campus.models import Building, Room, Schedule
from announcements.models import Announcement
from notifications.models import PushNotification

User = get_user_model()

# Moroccan first and last names for generating students
FIRST_NAMES_M = [
    'Khalid', 'Hamza', 'Noureddine', 'Youssef', 'Omar', 'Amine', 'Mehdi',
    'Rachid', 'Samir', 'Karim', 'Ayoub', 'Bilal', 'Ismail', 'Hicham',
    'Mouad', 'Zakaria', 'Reda', 'Badr', 'Adil', 'Fouad', 'Taha', 'Walid',
    'Driss', 'Anass', 'Soufiane', 'Mohamed', 'Abderrahim', 'Othmane',
]
FIRST_NAMES_F = [
    'Meriame', 'Sara', 'Fatima', 'Khadija', 'Salma', 'Nadia', 'Imane',
    'Hajar', 'Zineb', 'Amina', 'Loubna', 'Sanaa', 'Asmaa', 'Houda',
    'Mariam', 'Rim', 'Yasmine', 'Ghita', 'Lamia', 'Soukaina',
]
LAST_NAMES = [
    'IBIZZI', 'BENCHAOUI', 'BOUHALI', 'DRIOUECH', 'ALAOUI', 'BENNANI',
    'ELMANSOURI', 'IDRISSI', 'LAHLOU', 'TAZI', 'FILALI', 'BERRADA',
    'CHRAIBI', 'FASSI', 'HAJJI', 'KABBAJ', 'MRANI', 'OUAZZANI',
    'SQALLI', 'TAHIRI', 'BELMEKKI', 'ZOUHAIR', 'AMRANI', 'NACIRI',
    'BOUAZZA', 'CHTIOUI', 'DAHBI', 'ELAMRANI', 'GHARBI', 'HASSANI',
    'JABRI', 'KADIRI', 'LOUDIYI', 'MANSOURI', 'NAJI', 'OUHADI',
    'RAHMANI', 'SABRI', 'TOUMI', 'YAMANI',
]


class Command(BaseCommand):
    help = 'Seed the database with sample data for Smart Campus'

    def handle(self, *args, **options):
        self.stdout.write('Clearing existing data...')
        Schedule.objects.all().delete()
        Room.objects.all().delete()
        Building.objects.all().delete()
        Announcement.objects.all().delete()
        PushNotification.objects.all().delete()
        User.objects.filter(role='student').delete()

        # ── Admin user ──
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@ensiasd.ma',
                'first_name': 'Admin',
                'last_name': 'ENSIASD',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin.set_password('admin123')
            admin.save()
        self.stdout.write(self.style.SUCCESS('[OK] Admin user created (admin / admin123)'))

        # ── Buildings ──
        bat_a = Building.objects.create(
            name='Bâtiment A', description='Salles TD & CM',
            icon_color='#3B82F6', latitude=30.4715, longitude=-8.8685)
        bat_b = Building.objects.create(
            name='Bâtiment B', description='Salles TP Informatique',
            icon_color='#10B981', latitude=30.4690, longitude=-8.8710)
        amphi = Building.objects.create(
            name='Amphithéâtres', description='Amphi 1, 2, 3',
            icon_color='#8B5CF6', latitude=30.4685, longitude=-8.8690)
        labos = Building.objects.create(
            name='Laboratoires', description='Labos spécialisés',
            icon_color='#F59E0B', latitude=30.4720, longitude=-8.8705)
        self.stdout.write(self.style.SUCCESS('[OK] 4 buildings created'))

        # ── Rooms ──
        rooms_data = [
            # Bâtiment A
            {'building': bat_a, 'name': 'A101', 'floor': 1, 'type': 'TD', 'capacity': 40, 'equipment': ['Tableau', 'Projecteur'], 'status': 'occupee'},
            {'building': bat_a, 'name': 'A102', 'floor': 1, 'type': 'TD', 'capacity': 40, 'equipment': ['Tableau', 'Projecteur'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A103', 'floor': 1, 'type': 'CM', 'capacity': 60, 'equipment': ['Tableau', 'Projecteur', 'Micro'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A201', 'floor': 2, 'type': 'TD', 'capacity': 35, 'equipment': ['Tableau'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A202', 'floor': 2, 'type': 'TD', 'capacity': 35, 'equipment': ['Tableau', 'Wi-Fi'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A203', 'floor': 2, 'type': 'TD', 'capacity': 35, 'equipment': ['Tableau'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A204', 'floor': 2, 'type': 'TD', 'capacity': 35, 'equipment': ['Tableau', 'Projecteur'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A301', 'floor': 3, 'type': 'TD', 'capacity': 30, 'equipment': ['Tableau'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A302', 'floor': 3, 'type': 'TD', 'capacity': 30, 'equipment': ['Tableau'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A303', 'floor': 3, 'type': 'CM', 'capacity': 50, 'equipment': ['Projecteur', 'Micro'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A304', 'floor': 3, 'type': 'TD', 'capacity': 30, 'equipment': ['Tableau'], 'status': 'libre'},
            {'building': bat_a, 'name': 'A305', 'floor': 3, 'type': 'TD', 'capacity': 30, 'equipment': ['Tableau'], 'status': 'reservee'},
            # Bâtiment B
            {'building': bat_b, 'name': 'B201', 'floor': 2, 'type': 'TP', 'capacity': 25, 'equipment': ['PCs', 'Projecteur', 'Wi-Fi'], 'status': 'libre'},
            {'building': bat_b, 'name': 'B202', 'floor': 2, 'type': 'TP', 'capacity': 25, 'equipment': ['PCs', 'Projecteur', 'Wi-Fi'], 'status': 'libre'},
            {'building': bat_b, 'name': 'B203', 'floor': 2, 'type': 'TP', 'capacity': 30, 'equipment': ['PCs', 'Projecteur', 'Wi-Fi'], 'status': 'libre'},
            {'building': bat_b, 'name': 'B204', 'floor': 2, 'type': 'TP', 'capacity': 30, 'equipment': ['PCs', 'Projecteur', 'Wi-Fi'], 'status': 'libre'},
            {'building': bat_b, 'name': 'B301', 'floor': 3, 'type': 'TP', 'capacity': 25, 'equipment': ['PCs', 'Wi-Fi'], 'status': 'libre'},
            {'building': bat_b, 'name': 'B302', 'floor': 3, 'type': 'TP', 'capacity': 25, 'equipment': ['PCs', 'Wi-Fi'], 'status': 'libre'},
            {'building': bat_b, 'name': 'B303', 'floor': 3, 'type': 'TP', 'capacity': 30, 'equipment': ['PCs', 'Wi-Fi', 'Projecteur'], 'status': 'libre'},
            {'building': bat_b, 'name': 'B304', 'floor': 3, 'type': 'TP', 'capacity': 30, 'equipment': ['PCs', 'Wi-Fi'], 'status': 'libre'},
            # Amphithéâtres
            {'building': amphi, 'name': 'Amphi 1', 'floor': 0, 'type': 'amphi', 'capacity': 150, 'equipment': ['Micro', 'Projecteur'], 'status': 'libre'},
            {'building': amphi, 'name': 'Amphi 2', 'floor': 0, 'type': 'amphi', 'capacity': 120, 'equipment': ['Micro', 'Projecteur'], 'status': 'libre'},
            {'building': amphi, 'name': 'Amphi 3', 'floor': 0, 'type': 'amphi', 'capacity': 100, 'equipment': ['Micro', 'Projecteur'], 'status': 'libre'},
            # Labos
            {'building': labos, 'name': 'Labo Info', 'floor': 1, 'type': 'labo', 'capacity': 25, 'equipment': ['PCs', 'Imprimante'], 'status': 'reservee'},
            {'building': labos, 'name': 'Labo Réseaux', 'floor': 1, 'type': 'labo', 'capacity': 20, 'equipment': ['Routeurs', 'Switches', 'PCs'], 'status': 'libre'},
            {'building': labos, 'name': 'Labo Électronique', 'floor': 2, 'type': 'labo', 'capacity': 20, 'equipment': ['Oscilloscopes', 'Fer à souder'], 'status': 'libre'},
            {'building': labos, 'name': 'Labo Maths', 'floor': 2, 'type': 'labo', 'capacity': 25, 'equipment': ['PCs', 'Tableau'], 'status': 'libre'},
            {'building': labos, 'name': 'Labo IA', 'floor': 3, 'type': 'labo', 'capacity': 20, 'equipment': ['GPUs', 'PCs'], 'status': 'libre'},
        ]
        room_objects = {}
        for rd in rooms_data:
            r = Room.objects.create(**rd)
            room_objects[r.name] = r
        self.stdout.write(self.style.SUCCESS(f'[OK] {len(rooms_data)} rooms created'))

        # ── Schedule (Week 10 - IL) ──
        il_schedule = [
            (0, '08:00', '10:00', 'Algorithmique Avancée', 'A101', 'Pr. Rassam'),
            (0, '14:00', '16:00', 'BDD', 'Labo Info', 'Pr. Elmansouri'),
            (1, '08:00', '10:00', 'Réseaux', 'B204', 'Pr. Tazi'),
            (1, '10:00', '12:00', 'Dev Mobile', 'B204', 'Pr. Hajji'),
            (1, '14:00', '16:00', 'Génie Logiciel', 'Amphi 1', 'Pr. Idrissi'),
            (1, '16:00', '18:00', 'Sécurité', 'A203', 'Pr. Bennani'),
            (2, '08:00', '10:00', 'GL', 'Amphi 1', 'Pr. Idrissi'),
            (2, '10:00', '12:00', 'BDD', 'Labo Info', 'Pr. Elmansouri'),
            (4, '16:00', '18:00', 'Dev Web', 'B204', 'Pr. Filali'),
        ]
        for day, start, end, subj, room_name, prof in il_schedule:
            Schedule.objects.create(
                room=room_objects[room_name], filiere='IL', day_of_week=day,
                start_time=time(*map(int, start.split(':'))),
                end_time=time(*map(int, end.split(':'))),
                subject=subj, professor=prof, week_number=10,
            )

        # ── Schedule (Week 10 - SDBDIA) ──
        sdbdia_schedule = [
            (0, '08:00', '10:00', 'Statistiques', 'A102', 'Pr. Lahlou'),
            (0, '10:00', '12:00', 'Machine Learning', 'Labo IA', 'Pr. Sqalli'),
            (1, '08:00', '10:00', 'Big Data', 'B201', 'Pr. Naciri'),
            (1, '14:00', '16:00', 'Deep Learning', 'Labo IA', 'Pr. Sqalli'),
            (2, '08:00', '10:00', 'Data Mining', 'B202', 'Pr. Berrada'),
            (2, '10:00', '12:00', 'Visualisation', 'Labo Info', 'Pr. Chraibi'),
            (3, '08:00', '10:00', 'NLP', 'Amphi 2', 'Pr. Fassi'),
            (4, '08:00', '10:00', 'Projet Data', 'B203', 'Pr. Kabbaj'),
        ]
        for day, start, end, subj, room_name, prof in sdbdia_schedule:
            Schedule.objects.create(
                room=room_objects[room_name], filiere='SDBDIA', day_of_week=day,
                start_time=time(*map(int, start.split(':'))),
                end_time=time(*map(int, end.split(':'))),
                subject=subj, professor=prof, week_number=10,
            )
        self.stdout.write(self.style.SUCCESS(f'[OK] {len(il_schedule) + len(sdbdia_schedule)} schedule entries created'))

        # ── Students ──
        # Pre-hash two passwords to reuse across all users (much faster than per-user hashing)
        from django.contrib.auth.hashers import make_password
        hashed_pw = make_password('student123')

        # Named students first (using create_user for proper creation)
        named_students = [
            ('ibizzikhalid19', 'ibizzikhalid19@gmail.com', 'Khalid', 'IBIZZI', 'IL', 'S8'),
            ('benchaoui', 'benchaoui@ensiasd.ma', 'Hamza', 'BENCHAOUI', 'IL', 'S8'),
            ('bouhali', 'bouhali@ensiasd.ma', 'Meriame', 'BOUHALI', 'IL', 'S8'),
            ('driouech', 'driouech@ensiasd.ma', 'Noureddine', 'DRIOUECH', 'IL', 'S8'),
            ('alaoui.sara', 'alaoui@ensiasd.ma', 'Sara', 'ALAOUI', 'SDBDIA', 'S6'),
        ]
        for uname, email, first, last, fil, sem in named_students:
            User.objects.create(
                username=uname, email=email, password=hashed_pw,
                first_name=first, last_name=last, role='student',
                filiere=fil, semestre=sem, is_active=True,
            )

        # Generate remaining students in bulk
        all_names = FIRST_NAMES_M + FIRST_NAMES_F
        semestres_il = ['S2', 'S4', 'S6', 'S8']
        semestres_sdbdia = ['S2', 'S4', 'S6']

        il_users = []
        for i in range(172 - 4):  # 4 IL already created above
            first = random.choice(all_names)
            last = random.choice(LAST_NAMES)
            il_users.append(User(
                username=f"il.{first.lower()}.{last.lower()}.{i}",
                email=f"il{i}@ensiasd.ma",
                password=hashed_pw,
                first_name=first, last_name=last,
                role='student', filiere='IL',
                semestre=random.choice(semestres_il),
                is_active=True,
            ))
        User.objects.bulk_create(il_users, ignore_conflicts=True)

        sdbdia_users = []
        for i in range(146 - 1):  # 1 SDBDIA already created above
            first = random.choice(all_names)
            last = random.choice(LAST_NAMES)
            sdbdia_users.append(User(
                username=f"sd.{first.lower()}.{last.lower()}.{i}",
                email=f"sd{i}@ensiasd.ma",
                password=hashed_pw,
                first_name=first, last_name=last,
                role='student', filiere='SDBDIA',
                semestre=random.choice(semestres_sdbdia),
                is_active=True,
            ))
        User.objects.bulk_create(sdbdia_users, ignore_conflicts=True)

        total = User.objects.filter(role='student').count()
        self.stdout.write(self.style.SUCCESS(f'[OK] {total} students created'))

        # ── Announcements ──
        Announcement.objects.create(
            title='Changement salle – TD Réseaux',
            body='Le TD Réseaux du jeudi 05/03 est déplacé de B204 vers A101.',
            type='urgent', target_filiere='IL', notification_sent=True,
        )
        Announcement.objects.create(
            title='Examen rattrapage – BDD',
            body='L\'examen de rattrapage BDD aura lieu vendredi 07/03 à 9h00 en Amphi 1.',
            type='examen', target_filiere='ALL', notification_sent=True,
        )
        Announcement.objects.create(
            title='Conférence IA – Amphi 1',
            body='Conférence organisée par le club tech le 10 Mars. Tous les étudiants sont invités.',
            type='evenement', target_filiere='ALL', notification_sent=False,
        )
        Announcement.objects.create(
            title='Fermeture bibliothèque',
            body='La bibliothèque sera fermée du 08 au 10 Mars pour travaux de maintenance.',
            type='info', target_filiere='ALL', notification_sent=False,
        )
        self.stdout.write(self.style.SUCCESS('[OK] 4 announcements created'))

        # ── Push Notification History ──
        PushNotification.objects.create(
            title='Changement salle TD Réseaux',
            message='Le TD Réseaux est déplacé de B204 vers A101 jeudi.',
            target_filiere='IL', recipient_count=42, status='sent',
        )
        PushNotification.objects.create(
            title='Rappel examen rattrapage',
            message='Examen rattrapage BDD le 07/03 à 9h en Amphi 1.',
            target_filiere='ALL', recipient_count=318, status='sent',
        )
        PushNotification.objects.create(
            title='Conférence IA demain',
            message='N\'oubliez pas la conférence IA demain en Amphi 1.',
            target_filiere='ALL', recipient_count=318, status='sent',
        )
        self.stdout.write(self.style.SUCCESS('[OK] 3 push notification history entries created'))

        self.stdout.write(self.style.SUCCESS('\nDatabase seeded successfully!'))
