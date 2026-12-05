#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double price;
    int qty;
    cin >> price >> qty;
    cout << fixed << setprecision(2) << "Total: " << price * qty << "\n";
    return 0;
}
