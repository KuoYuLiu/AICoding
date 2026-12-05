#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    int h = n / 100, t = n / 10 % 10, o = n % 10;
    cout << h << " " << t << " " << o << " " << h + t + o << "\n" << o * 100 + t * 10 + h << "\n";
    return 0;
}
