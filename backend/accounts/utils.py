def is_admin(user):
    return user.is_superuser


def is_manager(user):
    return user.groups.filter(name='Manager').exists()


def is_admin_or_manager(user):
    return is_admin(user) or is_manager(user)


def is_student(user):
    return user.groups.filter(name='Student').exists()


def is_staff(user):
    return user.groups.filter(name='Staff').exists()


def is_office_staff(user):
    return is_admin_or_manager(user) or is_staff(user)


def is_any_role(user):
    return is_office_staff(user) or is_student(user)


def is_staff_or_student(user):
    return is_office_staff(user) or is_student(user)
