#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int d;
    cin >> d;
    switch (d) {
    case 1: cout << "Monday\n"; break;
    case 2: cout << "Tuesday\n"; break;
    case 3: cout << "Wednesday\n"; break;
    case 4: cout << "Thursday\n"; break;
    case 5: cout << "Friday\n"; break;
    case 6: cout << "Saturday\n"; break;
    case 7: cout << "Sunday\n"; break;
    default: cout << "invalid\n";
    }
    return 0;
}
