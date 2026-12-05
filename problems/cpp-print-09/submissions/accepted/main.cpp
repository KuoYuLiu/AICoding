#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    double total = 0;
    cout << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        string name;
        double price;
        int qty;
        cin >> name >> price >> qty;
        cout << name << " x" << qty << " = " << price * qty << "\n";
        total += price * qty;
    }
    cout << "TOTAL " << total << "\n";
    return 0;
}
