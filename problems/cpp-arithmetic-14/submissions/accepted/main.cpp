#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long a, b, c;
    cin >> a >> b >> c;
    if (a + b <= c || a + c <= b || b + c <= a) {
        cout << "invalid\n";
        return 0;
    }
    if (a == b && b == c) cout << "equilateral\n";
    else if (a == b || b == c || a == c) cout << "isosceles\n";
    else cout << "scalene\n";
    bool right = a * a + b * b == c * c || a * a + c * c == b * b || b * b + c * c == a * a;
    cout << (right ? "right" : "not right") << "\n";
    double s = (a + b + c) / 2.0;
    cout << fixed << setprecision(2) << sqrt(s * (s - a) * (s - b) * (s - c)) << "\n";
    return 0;
}
