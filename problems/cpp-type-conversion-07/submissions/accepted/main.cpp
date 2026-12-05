#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    char c;
    cin >> c;
    if (c >= 'a' && c <= 'z') c = c - 'a' + 'A';
    else if (c >= 'A' && c <= 'Z') c = c - 'A' + 'a';
    cout << c << "\n";
    return 0;
}
