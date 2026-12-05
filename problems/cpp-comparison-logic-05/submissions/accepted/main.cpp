#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int y;
    cin >> y;
    cout << ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0 ? "leap" : "common") << "\n";
    return 0;
}
