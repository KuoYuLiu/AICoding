#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    cout << (a == b ? "equal" : "different") << "\n" << (a == b ? "same" : (a < b ? a : b)) << "\n";
    return 0;
}
