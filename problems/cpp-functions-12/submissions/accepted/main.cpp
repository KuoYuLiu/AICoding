#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

string say(int d) {
    const string names[] = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"};
    return names[d];
}

int main() {
    string s, out;
    cin >> s;
    for (size_t i = 0; i < s.size(); i++) out += (i ? "-" : "") + say(s[i] - '0');
    cout << out << "\n";
    return 0;
}
