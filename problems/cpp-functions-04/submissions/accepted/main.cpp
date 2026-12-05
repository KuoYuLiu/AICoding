#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

double c2f(double c) {
    return c * 9 / 5 + 32;
}

int main() {
    int n;
    double c;
    cin >> n;
    cout << fixed << setprecision(1);
    for (int i = 0; i < n; i++) {
        cin >> c;
        cout << c2f(c) << "\n";
    }
    return 0;
}
