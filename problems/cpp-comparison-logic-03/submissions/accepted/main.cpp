#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int d;
    cin >> d;
    cout << (d == 6 || d == 7 ? "weekend" : "weekday") << "\n";
    return 0;
}
