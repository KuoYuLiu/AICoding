#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
#include <memory>
using namespace std;

class Person {
public:
    string name;
    int age;

    Person(string n, int a) : name(n), age(a) {}
    virtual ~Person() {}

    virtual string introduce() const {
        return "I am " + name + ", " + to_string(age) + " years old.";
    }
};

class Student : public Person {
public:
    string school;

    Student(string n, int a, string s) : Person(n, a), school(s) {}

    string introduce() const override {
        return Person::introduce() + " I study at " + school + ".";
    }
};

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        char kind;
        string name;
        int age;
        cin >> kind >> name >> age;
        Person* p;
        if (kind == 'S') {
            string school;
            cin >> school;
            p = new Student(name, age, school);
        } else {
            p = new Person(name, age);
        }
        cout << p->introduce() << "\n";
        delete p;
    }
    return 0;
}
