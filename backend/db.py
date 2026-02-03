# Database connection module
mongo = None

def init_db(mongo_instance):
    global mongo
    mongo = mongo_instance

