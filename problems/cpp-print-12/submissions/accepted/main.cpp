#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double x;
    cin >> x;
    cout << fixed << setprecision(3) << x << "\n";
    cout << setprecision(1) << setw(12) << x * x << "\n";
    cout << setfill('0') << setw(6) << (int)x << "\n";
    return 0;
}
