#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double c;
    cin >> c;
    double f = c * 9 / 5 + 32;
    double k = c + 273.15;
    cout << fixed << setprecision(1) << f << " " << setprecision(2) << k << "\n";
    return 0;
}
