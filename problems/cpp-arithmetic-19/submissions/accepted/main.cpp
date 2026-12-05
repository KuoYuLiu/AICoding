#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    double n;
    cin >> n;
    double x = n;
    int steps = 0;
    if (n > 0) {
        while (true) {
            double next = (x + n / x) / 2;
            steps++;
            if (fabs(next - x) < 1e-12) {
                x = next;
                break;
            }
            x = next;
        }
    }
    cout << fixed << setprecision(6) << x << " " << steps << "\n";
    return 0;
}
