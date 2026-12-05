#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    double sum = 0;
    cout << fixed << setprecision(1);
    for (int i = 0; i < n; i++) {
        int s;
        cin >> s;
        double g = s / 25.0;
        sum += g;
        cout << (i ? " " : "") << g;
    }
    cout << "\n" << setprecision(2) << sum / n << "\n";
    return 0;
}
