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
    string s, vowels = "aeiou";
    getline(cin, s);
    int count = 0;
    for (char c : s)
        if (vowels.find(tolower(c)) != string::npos) count++;
    cout << count << "\n";
    return 0;
}
