#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    int k;
    string s;
    cin >> k;
    cin.ignore();
    getline(cin, s);
    for (char &c : s) {
        if (islower(c)) c = 'a' + (c - 'a' + k) % 26;
        else if (isupper(c)) c = 'A' + (c - 'A' + k) % 26;
    }
    cout << s << "\n";
    return 0;
}
