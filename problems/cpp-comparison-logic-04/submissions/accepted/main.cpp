#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int x;
    cin >> x;
    cout << boolalpha << !(x < 0) << "\n" << (x == 0) << "\n";
    return 0;
}
