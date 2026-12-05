#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double h, w;
    cin >> h >> w;
    cout << fixed << setprecision(2) << w / (h * h) << "\n";
    return 0;
}
