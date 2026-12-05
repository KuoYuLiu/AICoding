#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

double bmi(double kg, double m) {
    return kg / (m * m);
}

string level(double b) {
    if (b < 18.5) return "under";
    if (b < 24) return "normal";
    if (b < 27) return "over";
    return "obese";
}

int main() {
    double h, w;
    cin >> h >> w;
    double b = bmi(w, h / 100);
    cout << fixed << setprecision(1) << b << " " << level(b) << "\n";
    return 0;
}
