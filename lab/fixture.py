# Executed by manage.py shell in the disposable lab container only.
import os
from organisations.models import Organisation
from projects.models import Project
from environments.models import Environment
from features.models import Feature, FeatureState

org, _ = Organisation.objects.get_or_create(name="Screen lab")
project, _ = Project.objects.get_or_create(name="Checkout lab", organisation=org)
env, _ = Environment.objects.get_or_create(name="Staging", project=project)
feature, _ = Feature.objects.get_or_create(name="checkout_v2", project=project)
state = FeatureState.objects.get(environment=env, feature=feature, identity=None, feature_segment=None)
state.enabled = os.environ["LAB_FLAG"] == "on"
state.save()
print("LAB_ENV=" + env.api_key)
