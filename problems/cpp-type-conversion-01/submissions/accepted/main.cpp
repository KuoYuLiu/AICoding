#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << a / b << "\n" << fixed << setprecision(2) << (double)a / b << "\n";
    return 0;
}
