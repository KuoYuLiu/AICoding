#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    const double PI = 3.14159;
    double r;
    cin >> r;
    cout << fixed << setprecision(2) << 2 * PI * r << "\n" << PI * r * r << "\n";
    return 0;
}
