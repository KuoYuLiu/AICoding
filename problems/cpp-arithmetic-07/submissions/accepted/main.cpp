#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    double a, b, c;
    cin >> a >> b >> c;
    double d = b * b - 4 * a * c;
    cout << fixed << setprecision(2);
    if (d < 0) cout << "no real root\n";
    else if (d == 0) cout << -b / (2 * a) + 0.0 << "\n";
    else {
        double r1 = (-b + sqrt(d)) / (2 * a), r2 = (-b - sqrt(d)) / (2 * a);
        cout << max(r1, r2) << " " << min(r1, r2) << "\n";
    }
    return 0;
}
