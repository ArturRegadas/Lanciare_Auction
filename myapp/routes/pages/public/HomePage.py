from flask import render_template, Blueprint, Response

from myapp.repositories.ProductRepository import get_home_products

home = Blueprint("homePage", __name__)


@home.route("/")
def HomePage() -> Response:
    top_products, products_status = get_home_products(8)
    return render_template(
        "Index.html",
        top_products=top_products,
        products_status=products_status
    )
