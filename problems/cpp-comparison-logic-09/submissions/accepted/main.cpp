#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << (b != 0 && a / b > 2 ? "yes" : "no") << "\n" << (b == 0 || a % b == 0 ? "yes" : "no") << "\n";
    return 0;
}
