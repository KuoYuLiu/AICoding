#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

double toFahrenheit(double c) {
    if (c < -273.15) throw domain_error("below absolute zero");
    return c * 9 / 5 + 32;
}

int main() {
    int q;
    double c;
    cin >> q;
    cout << fixed << setprecision(1);
    while (q--) {
        cin >> c;
        try {
            cout << toFahrenheit(c) << "\n";
        } catch (const domain_error &e) {
            cout << e.what() << "\n";
        }
    }
    return 0;
}
