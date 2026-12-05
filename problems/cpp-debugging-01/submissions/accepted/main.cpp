#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    double avg = (a + b) / 2.0;
    cout << fixed << setprecision(2) << avg << "\n";
    return 0;
}
