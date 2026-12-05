#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long u[3], v[3];
    for (auto &x : u) cin >> x;
    for (auto &x : v) cin >> x;
    cout << u[0] + v[0] << " " << u[1] + v[1] << " " << u[2] + v[2] << "\n";
    long long dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    cout << dot << "\n";
    cout << u[1] * v[2] - u[2] * v[1] << " " << u[2] * v[0] - u[0] * v[2] << " " << u[0] * v[1] - u[1] * v[0] << "\n";
    double lu = sqrt((double)(u[0] * u[0] + u[1] * u[1] + u[2] * u[2])), lv = sqrt((double)(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]));
    if (lu == 0 || lv == 0) cout << "undefined\n";
    else {
        double c = dot / (lu * lv);
        c = max(-1.0, min(1.0, c));
        cout << fixed << setprecision(2) << acos(c) * 180 / acos(-1.0) << "\n";
    }
    return 0;
}
