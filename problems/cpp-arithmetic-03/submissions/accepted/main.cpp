#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    cout << (n % 2 == 0 ? "even" : "odd") << "\n" << n % 3 << "\n";
    return 0;
}
