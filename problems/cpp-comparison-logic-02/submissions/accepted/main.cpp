#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int x;
    cin >> x;
    cout << (x >= 1 && x <= 100 ? "in" : "out") << "\n";
    return 0;
}
